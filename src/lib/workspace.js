// Workspace Module
// Phase 9: Enterprise team collaboration features
// Provides workspace, team, and user management

/**
 * User roles within a workspace
 */
export const UserRoles = {
  OWNER: 'owner',         // Full control, billing, can delete workspace
  ADMIN: 'admin',         // Can manage members, settings, all papers
  EDITOR: 'editor',       // Can create/edit papers and visualizations
  VIEWER: 'viewer'        // Read-only access
};

/**
 * Permission actions
 */
export const Permissions = {
  // Workspace
  WORKSPACE_DELETE: 'workspace:delete',
  WORKSPACE_SETTINGS: 'workspace:settings',
  WORKSPACE_BILLING: 'workspace:billing',

  // Members
  MEMBER_INVITE: 'member:invite',
  MEMBER_REMOVE: 'member:remove',
  MEMBER_ROLE_CHANGE: 'member:role_change',

  // Papers
  PAPER_CREATE: 'paper:create',
  PAPER_EDIT: 'paper:edit',
  PAPER_DELETE: 'paper:delete',
  PAPER_SHARE: 'paper:share',

  // Visualizations
  VIZ_CREATE: 'viz:create',
  VIZ_EDIT: 'viz:edit',
  VIZ_DELETE: 'viz:delete',
  VIZ_EXPORT: 'viz:export',

  // Comments
  COMMENT_CREATE: 'comment:create',
  COMMENT_DELETE_OWN: 'comment:delete_own',
  COMMENT_DELETE_ANY: 'comment:delete_any'
};

/**
 * Role permissions mapping
 */
const ROLE_PERMISSIONS = {
  [UserRoles.OWNER]: Object.values(Permissions),
  [UserRoles.ADMIN]: [
    Permissions.WORKSPACE_SETTINGS,
    Permissions.MEMBER_INVITE,
    Permissions.MEMBER_REMOVE,
    Permissions.MEMBER_ROLE_CHANGE,
    Permissions.PAPER_CREATE,
    Permissions.PAPER_EDIT,
    Permissions.PAPER_DELETE,
    Permissions.PAPER_SHARE,
    Permissions.VIZ_CREATE,
    Permissions.VIZ_EDIT,
    Permissions.VIZ_DELETE,
    Permissions.VIZ_EXPORT,
    Permissions.COMMENT_CREATE,
    Permissions.COMMENT_DELETE_OWN,
    Permissions.COMMENT_DELETE_ANY
  ],
  [UserRoles.EDITOR]: [
    Permissions.PAPER_CREATE,
    Permissions.PAPER_EDIT,
    Permissions.PAPER_SHARE,
    Permissions.VIZ_CREATE,
    Permissions.VIZ_EDIT,
    Permissions.VIZ_EXPORT,
    Permissions.COMMENT_CREATE,
    Permissions.COMMENT_DELETE_OWN
  ],
  [UserRoles.VIEWER]: [
    Permissions.VIZ_EXPORT,
    Permissions.COMMENT_CREATE,
    Permissions.COMMENT_DELETE_OWN
  ]
};

/**
 * Check if a role has a permission
 */
export function hasPermission(role, permission) {
  return ROLE_PERMISSIONS[role]?.includes(permission) || false;
}

/**
 * Create a new user
 */
export function createUser({
  id,
  email,
  name,
  avatar = null,
  createdAt = new Date().toISOString()
}) {
  return {
    id: id || `user-${Date.now()}`,
    email,
    name,
    avatar,
    createdAt,
    lastActive: createdAt
  };
}

/**
 * Create a workspace member (user with role)
 */
export function createMember({
  userId,
  role = UserRoles.VIEWER,
  joinedAt = new Date().toISOString()
}) {
  return {
    userId,
    role,
    joinedAt,
    lastActive: joinedAt
  };
}

/**
 * Create a new workspace
 */
export function createWorkspace({
  id,
  name,
  description = '',
  ownerId,
  settings = {}
}) {
  const now = new Date().toISOString();

  return {
    id: id || `ws-${Date.now()}`,
    name,
    description,
    createdAt: now,
    updatedAt: now,

    // Members indexed by userId
    members: {
      [ownerId]: createMember({ userId: ownerId, role: UserRoles.OWNER })
    },

    // Settings
    settings: {
      defaultComplexity: 'standard',
      allowGuestAccess: false,
      requireApproval: false,
      ...settings
    },

    // Stats
    stats: {
      paperCount: 0,
      vizCount: 0,
      memberCount: 1
    }
  };
}

/**
 * Workspace class for managing workspace state
 */
export class Workspace {
  constructor(data) {
    Object.assign(this, data);
  }

  /**
   * Add a member to workspace
   */
  addMember(userId, role = UserRoles.VIEWER) {
    if (this.members[userId]) {
      throw new Error('User is already a member');
    }

    this.members[userId] = createMember({ userId, role });
    this.stats.memberCount++;
    this.updatedAt = new Date().toISOString();
    return this.members[userId];
  }

  /**
   * Remove a member from workspace
   */
  removeMember(userId) {
    const member = this.members[userId];
    if (!member) {
      throw new Error('User is not a member');
    }
    if (member.role === UserRoles.OWNER) {
      throw new Error('Cannot remove workspace owner');
    }

    delete this.members[userId];
    this.stats.memberCount--;
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Update member role
   */
  setMemberRole(userId, newRole) {
    const member = this.members[userId];
    if (!member) {
      throw new Error('User is not a member');
    }
    if (member.role === UserRoles.OWNER && newRole !== UserRoles.OWNER) {
      throw new Error('Cannot demote workspace owner');
    }

    member.role = newRole;
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Get member by userId
   */
  getMember(userId) {
    return this.members[userId] || null;
  }

  /**
   * Get all members as array
   */
  getMembers() {
    return Object.values(this.members);
  }

  /**
   * Check if user has permission
   */
  userHasPermission(userId, permission) {
    const member = this.members[userId];
    if (!member) return false;
    return hasPermission(member.role, permission);
  }

  /**
   * Update workspace settings
   */
  updateSettings(updates) {
    this.settings = { ...this.settings, ...updates };
    this.updatedAt = new Date().toISOString();
  }

  /**
   * Export workspace data
   */
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      members: this.members,
      settings: this.settings,
      stats: this.stats
    };
  }

  /**
   * Create from JSON
   */
  static fromJSON(data) {
    return new Workspace(data);
  }
}

/**
 * Paper within a workspace
 */
export function createPaper({
  id,
  workspaceId,
  title,
  source = null,       // Original PDF/text
  content = null,      // Extracted content
  authorId,
  collaborators = [],
  status = 'draft'
}) {
  const now = new Date().toISOString();

  return {
    id: id || `paper-${Date.now()}`,
    workspaceId,
    title,
    source,
    content,
    authorId,
    collaborators,
    status,  // draft, processing, ready, archived
    createdAt: now,
    updatedAt: now,

    // Generated visualizations
    visualizations: [],

    // Metadata
    metadata: {
      pageCount: 0,
      figureCount: 0,
      wordCount: 0
    }
  };
}

/**
 * Visualization within a paper
 */
export function createVisualization({
  id,
  paperId,
  spec,
  authorId,
  version = 1
}) {
  const now = new Date().toISOString();

  return {
    id: id || `viz-${Date.now()}`,
    paperId,
    spec,         // VizSchema spec
    authorId,
    version,
    createdAt: now,
    updatedAt: now,

    // Version history
    history: [{
      version: 1,
      spec,
      authorId,
      timestamp: now
    }]
  };
}

/**
 * Comment on a visualization or paper
 */
export function createComment({
  id,
  targetType,    // 'paper' | 'visualization' | 'element'
  targetId,
  authorId,
  content,
  parentId = null,  // For replies
  position = null   // { x, y } for positioned comments
}) {
  const now = new Date().toISOString();

  return {
    id: id || `comment-${Date.now()}`,
    targetType,
    targetId,
    authorId,
    content,
    parentId,
    position,
    createdAt: now,
    updatedAt: now,
    resolved: false,
    reactions: {}  // { emoji: [userId] }
  };
}

/**
 * Real-time presence information
 */
export function createPresence({
  userId,
  workspaceId,
  currentPaper = null,
  currentViz = null,
  cursor = null,
  selection = null
}) {
  return {
    userId,
    workspaceId,
    currentPaper,
    currentViz,
    cursor,       // { x, y }
    selection,    // Selected element IDs
    lastSeen: new Date().toISOString(),
    status: 'online'  // online, away, offline
  };
}

/**
 * Activity log entry
 */
export function createActivity({
  workspaceId,
  userId,
  action,         // 'paper_created', 'viz_edited', 'member_joined', etc.
  targetType,
  targetId,
  details = {}
}) {
  return {
    id: `activity-${Date.now()}`,
    workspaceId,
    userId,
    action,
    targetType,
    targetId,
    details,
    timestamp: new Date().toISOString()
  };
}

/**
 * Workspace store (in-memory for now)
 */
class WorkspaceStore {
  constructor() {
    this.workspaces = new Map();
    this.users = new Map();
    this.papers = new Map();
    this.visualizations = new Map();
    this.comments = new Map();
    this.activities = [];
    this.presence = new Map();
    this.listeners = new Set();
  }

  // Workspace operations
  createWorkspace(data) {
    const workspace = new Workspace(createWorkspace(data));
    this.workspaces.set(workspace.id, workspace);
    this.notify('workspace_created', workspace);
    return workspace;
  }

  getWorkspace(id) {
    return this.workspaces.get(id);
  }

  getUserWorkspaces(userId) {
    return Array.from(this.workspaces.values()).filter(
      ws => ws.members[userId]
    );
  }

  // User operations
  registerUser(data) {
    const user = createUser(data);
    this.users.set(user.id, user);
    return user;
  }

  getUser(id) {
    return this.users.get(id);
  }

  // Paper operations
  createPaper(data) {
    const paper = createPaper(data);
    this.papers.set(paper.id, paper);

    const workspace = this.getWorkspace(paper.workspaceId);
    if (workspace) {
      workspace.stats.paperCount++;
    }

    this.logActivity({
      workspaceId: paper.workspaceId,
      userId: paper.authorId,
      action: 'paper_created',
      targetType: 'paper',
      targetId: paper.id,
      details: { title: paper.title }
    });

    this.notify('paper_created', paper);
    return paper;
  }

  getPaper(id) {
    return this.papers.get(id);
  }

  getWorkspacePapers(workspaceId) {
    return Array.from(this.papers.values()).filter(
      p => p.workspaceId === workspaceId
    );
  }

  // Visualization operations
  createVisualization(data) {
    const viz = createVisualization(data);
    this.visualizations.set(viz.id, viz);

    const paper = this.getPaper(viz.paperId);
    if (paper) {
      paper.visualizations.push(viz.id);
    }

    this.notify('viz_created', viz);
    return viz;
  }

  // Comment operations
  addComment(data) {
    const comment = createComment(data);
    this.comments.set(comment.id, comment);
    this.notify('comment_added', comment);
    return comment;
  }

  getComments(targetType, targetId) {
    return Array.from(this.comments.values()).filter(
      c => c.targetType === targetType && c.targetId === targetId
    );
  }

  // Activity log
  logActivity(data) {
    const activity = createActivity(data);
    this.activities.unshift(activity);
    // Keep last 1000 activities
    if (this.activities.length > 1000) {
      this.activities = this.activities.slice(0, 1000);
    }
    this.notify('activity', activity);
    return activity;
  }

  getWorkspaceActivities(workspaceId, limit = 50) {
    return this.activities
      .filter(a => a.workspaceId === workspaceId)
      .slice(0, limit);
  }

  // Presence
  updatePresence(data) {
    const presence = createPresence(data);
    this.presence.set(data.userId, presence);
    this.notify('presence_updated', presence);
    return presence;
  }

  getWorkspacePresence(workspaceId) {
    return Array.from(this.presence.values()).filter(
      p => p.workspaceId === workspaceId && p.status !== 'offline'
    );
  }

  // Event system
  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  notify(event, data) {
    this.listeners.forEach(listener => {
      try {
        listener(event, data);
      } catch (e) {
        console.error('Listener error:', e);
      }
    });
  }

  // Export/Import
  exportAll() {
    return {
      workspaces: Array.from(this.workspaces.values()).map(w => w.toJSON()),
      users: Array.from(this.users.values()),
      papers: Array.from(this.papers.values()),
      visualizations: Array.from(this.visualizations.values()),
      comments: Array.from(this.comments.values()),
      activities: this.activities.slice(0, 100)
    };
  }

  importAll(data) {
    if (data.workspaces) {
      data.workspaces.forEach(w => {
        this.workspaces.set(w.id, Workspace.fromJSON(w));
      });
    }
    if (data.users) {
      data.users.forEach(u => this.users.set(u.id, u));
    }
    if (data.papers) {
      data.papers.forEach(p => this.papers.set(p.id, p));
    }
    if (data.visualizations) {
      data.visualizations.forEach(v => this.visualizations.set(v.id, v));
    }
    if (data.comments) {
      data.comments.forEach(c => this.comments.set(c.id, c));
    }
    if (data.activities) {
      this.activities = data.activities;
    }
  }

  // Clear store (for testing)
  clear() {
    this.workspaces.clear();
    this.users.clear();
    this.papers.clear();
    this.visualizations.clear();
    this.comments.clear();
    this.activities = [];
    this.presence.clear();
  }
}

// Singleton store instance
let storeInstance = null;

export function getWorkspaceStore() {
  if (!storeInstance) {
    storeInstance = new WorkspaceStore();
  }
  return storeInstance;
}

export function resetWorkspaceStore() {
  storeInstance = new WorkspaceStore();
  return storeInstance;
}

export default {
  UserRoles,
  Permissions,
  hasPermission,
  createUser,
  createMember,
  createWorkspace,
  Workspace,
  createPaper,
  createVisualization,
  createComment,
  createPresence,
  createActivity,
  getWorkspaceStore,
  resetWorkspaceStore
};
