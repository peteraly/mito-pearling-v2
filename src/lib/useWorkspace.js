// Multi-User State Management Hook
// Phase 9: React context and hooks for workspace collaboration

import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  UserRoles,
  Permissions,
  hasPermission,
  getWorkspaceStore,
  createPresence
} from './workspace';

/**
 * Workspace context
 */
const WorkspaceContext = createContext(null);

/**
 * Current user context
 */
const CurrentUserContext = createContext(null);

/**
 * Workspace Provider component
 */
export function WorkspaceProvider({ children, initialUser = null }) {
  const store = getWorkspaceStore();
  const [currentUser, setCurrentUser] = useState(initialUser);
  const [currentWorkspace, setCurrentWorkspace] = useState(null);
  const [workspaces, setWorkspaces] = useState([]);
  const [papers, setPapers] = useState([]);
  const [presence, setPresence] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Presence heartbeat interval
  const presenceInterval = useRef(null);

  // Subscribe to store events
  useEffect(() => {
    const unsubscribe = store.subscribe((event, data) => {
      switch (event) {
        case 'workspace_created':
        case 'workspace_updated':
          if (currentUser) {
            setWorkspaces(store.getUserWorkspaces(currentUser.id));
          }
          break;

        case 'paper_created':
        case 'paper_updated':
          if (currentWorkspace && data.workspaceId === currentWorkspace.id) {
            setPapers(store.getWorkspacePapers(currentWorkspace.id));
          }
          break;

        case 'presence_updated':
          if (currentWorkspace && data.workspaceId === currentWorkspace.id) {
            setPresence(store.getWorkspacePresence(currentWorkspace.id));
          }
          break;

        case 'activity':
          if (currentWorkspace && data.workspaceId === currentWorkspace.id) {
            setActivities(prev => [data, ...prev.slice(0, 49)]);
          }
          break;
      }
    });

    return () => unsubscribe();
  }, [currentUser, currentWorkspace, store]);

  // Update presence heartbeat
  useEffect(() => {
    if (currentUser && currentWorkspace) {
      const updatePresence = () => {
        store.updatePresence({
          userId: currentUser.id,
          workspaceId: currentWorkspace.id,
          status: 'online'
        });
      };

      // Initial update
      updatePresence();

      // Heartbeat every 30 seconds
      presenceInterval.current = setInterval(updatePresence, 30000);

      return () => {
        if (presenceInterval.current) {
          clearInterval(presenceInterval.current);
        }
        // Mark as offline
        store.updatePresence({
          userId: currentUser.id,
          workspaceId: currentWorkspace.id,
          status: 'offline'
        });
      };
    }
  }, [currentUser, currentWorkspace, store]);

  // Load user workspaces on login
  useEffect(() => {
    if (currentUser) {
      setWorkspaces(store.getUserWorkspaces(currentUser.id));
    } else {
      setWorkspaces([]);
      setCurrentWorkspace(null);
    }
  }, [currentUser, store]);

  // Load workspace papers when workspace changes
  useEffect(() => {
    if (currentWorkspace) {
      setPapers(store.getWorkspacePapers(currentWorkspace.id));
      setPresence(store.getWorkspacePresence(currentWorkspace.id));
      setActivities(store.getWorkspaceActivities(currentWorkspace.id));
    } else {
      setPapers([]);
      setPresence([]);
      setActivities([]);
    }
  }, [currentWorkspace, store]);

  // Auth actions
  const login = useCallback((user) => {
    setCurrentUser(user);
    setError(null);
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setCurrentWorkspace(null);
    setError(null);
  }, []);

  const register = useCallback((userData) => {
    try {
      const user = store.registerUser(userData);
      setCurrentUser(user);
      return user;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [store]);

  // Workspace actions
  const createWorkspace = useCallback((data) => {
    if (!currentUser) {
      setError('Must be logged in to create workspace');
      return null;
    }
    try {
      const workspace = store.createWorkspace({
        ...data,
        ownerId: currentUser.id
      });
      setWorkspaces(store.getUserWorkspaces(currentUser.id));
      return workspace;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [currentUser, store]);

  const selectWorkspace = useCallback((workspaceId) => {
    const workspace = store.getWorkspace(workspaceId);
    if (workspace) {
      setCurrentWorkspace(workspace);
      setError(null);
    } else {
      setError('Workspace not found');
    }
  }, [store]);

  const inviteMember = useCallback((email, role = UserRoles.VIEWER) => {
    if (!currentWorkspace || !currentUser) return null;

    if (!currentWorkspace.userHasPermission(currentUser.id, Permissions.MEMBER_INVITE)) {
      setError('You do not have permission to invite members');
      return null;
    }

    // In real app, this would send an email invitation
    // For now, create a placeholder user
    const invitedUser = store.registerUser({
      email,
      name: email.split('@')[0]
    });

    try {
      currentWorkspace.addMember(invitedUser.id, role);
      store.logActivity({
        workspaceId: currentWorkspace.id,
        userId: currentUser.id,
        action: 'member_invited',
        targetType: 'member',
        targetId: invitedUser.id,
        details: { email, role }
      });
      return invitedUser;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [currentWorkspace, currentUser, store]);

  // Paper actions
  const createPaper = useCallback((data) => {
    if (!currentWorkspace || !currentUser) return null;

    if (!currentWorkspace.userHasPermission(currentUser.id, Permissions.PAPER_CREATE)) {
      setError('You do not have permission to create papers');
      return null;
    }

    try {
      const paper = store.createPaper({
        ...data,
        workspaceId: currentWorkspace.id,
        authorId: currentUser.id
      });
      return paper;
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [currentWorkspace, currentUser, store]);

  // Comment actions
  const addComment = useCallback((data) => {
    if (!currentUser) return null;

    try {
      return store.addComment({
        ...data,
        authorId: currentUser.id
      });
    } catch (e) {
      setError(e.message);
      return null;
    }
  }, [currentUser, store]);

  // Cursor/selection tracking
  const updateCursor = useCallback((cursor, selection = null) => {
    if (!currentUser || !currentWorkspace) return;

    store.updatePresence({
      userId: currentUser.id,
      workspaceId: currentWorkspace.id,
      cursor,
      selection
    });
  }, [currentUser, currentWorkspace, store]);

  const value = {
    // State
    currentUser,
    currentWorkspace,
    workspaces,
    papers,
    presence,
    activities,
    isLoading,
    error,

    // Auth actions
    login,
    logout,
    register,

    // Workspace actions
    createWorkspace,
    selectWorkspace,
    inviteMember,

    // Paper actions
    createPaper,

    // Comment actions
    addComment,

    // Presence actions
    updateCursor,

    // Permission check
    can: (permission) => {
      if (!currentUser || !currentWorkspace) return false;
      return currentWorkspace.userHasPermission(currentUser.id, permission);
    },

    // Store access (for advanced use)
    store
  };

  return (
    <WorkspaceContext.Provider value={value}>
      <CurrentUserContext.Provider value={currentUser}>
        {children}
      </CurrentUserContext.Provider>
    </WorkspaceContext.Provider>
  );
}

/**
 * Hook to access workspace context
 */
export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return context;
}

/**
 * Hook to access current user
 */
export function useCurrentUser() {
  return useContext(CurrentUserContext);
}

/**
 * Hook to check permission
 */
export function usePermission(permission) {
  const { can } = useWorkspace();
  return can(permission);
}

/**
 * Hook for presence tracking
 */
export function usePresence() {
  const { presence, currentUser } = useWorkspace();

  // Filter out current user and offline users
  const otherUsers = presence.filter(
    p => p.userId !== currentUser?.id && p.status !== 'offline'
  );

  return {
    presence: otherUsers,
    onlineCount: otherUsers.length
  };
}

/**
 * Hook for cursor tracking
 */
export function useCursorTracking(containerRef) {
  const { updateCursor, currentUser, currentWorkspace } = useWorkspace();
  const [localCursor, setLocalCursor] = useState(null);

  useEffect(() => {
    if (!containerRef?.current || !currentUser || !currentWorkspace) return;

    const container = containerRef.current;

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const cursor = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
      setLocalCursor(cursor);

      // Throttle network updates
      // In production, use requestAnimationFrame or debounce
      updateCursor(cursor);
    };

    const handleMouseLeave = () => {
      setLocalCursor(null);
      updateCursor(null);
    };

    container.addEventListener('mousemove', handleMouseMove);
    container.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      container.removeEventListener('mousemove', handleMouseMove);
      container.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [containerRef, currentUser, currentWorkspace, updateCursor]);

  return localCursor;
}

/**
 * Hook for real-time collaboration on a specific paper
 */
export function usePaperCollaboration(paperId) {
  const { store, currentUser, currentWorkspace, presence, addComment } = useWorkspace();
  const [comments, setComments] = useState([]);
  const [collaborators, setCollaborators] = useState([]);

  // Load comments
  useEffect(() => {
    if (paperId) {
      setComments(store.getComments('paper', paperId));
    }
  }, [paperId, store]);

  // Filter presence to users viewing this paper
  useEffect(() => {
    setCollaborators(
      presence.filter(p => p.currentPaper === paperId && p.userId !== currentUser?.id)
    );
  }, [presence, paperId, currentUser]);

  const addPaperComment = useCallback((content, position = null) => {
    if (!paperId) return null;

    const comment = addComment({
      targetType: 'paper',
      targetId: paperId,
      content,
      position
    });

    if (comment) {
      setComments(prev => [...prev, comment]);
    }

    return comment;
  }, [paperId, addComment]);

  return {
    comments,
    collaborators,
    addComment: addPaperComment,
    collaboratorCount: collaborators.length
  };
}

/**
 * Hook for activity feed
 */
export function useActivityFeed(limit = 20) {
  const { activities, currentWorkspace } = useWorkspace();

  const formattedActivities = activities.slice(0, limit).map(activity => ({
    ...activity,
    // Format timestamp
    timeAgo: formatTimeAgo(activity.timestamp),
    // Action description
    description: formatActivityDescription(activity)
  }));

  return {
    activities: formattedActivities,
    hasMore: activities.length > limit
  };
}

/**
 * Format timestamp to relative time
 */
function formatTimeAgo(timestamp) {
  const now = new Date();
  const then = new Date(timestamp);
  const seconds = Math.floor((now - then) / 1000);

  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

/**
 * Format activity to human-readable description
 */
function formatActivityDescription(activity) {
  const actions = {
    paper_created: 'created a paper',
    paper_updated: 'updated a paper',
    viz_created: 'created a visualization',
    viz_edited: 'edited a visualization',
    member_invited: 'invited a team member',
    member_joined: 'joined the workspace',
    comment_added: 'added a comment'
  };

  return actions[activity.action] || activity.action;
}

export default {
  WorkspaceProvider,
  useWorkspace,
  useCurrentUser,
  usePermission,
  usePresence,
  useCursorTracking,
  usePaperCollaboration,
  useActivityFeed
};
