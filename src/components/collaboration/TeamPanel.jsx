// Team Collaboration UI Components
// Phase 9: Enterprise team features

import { useState, useCallback } from 'react';
import {
  useWorkspace,
  usePresence,
  useActivityFeed,
  usePaperCollaboration
} from '../../lib/useWorkspace';
import { UserRoles, Permissions } from '../../lib/workspace';

/**
 * Team panel showing online members and activity
 */
export function TeamPanel({ className = '' }) {
  const { currentWorkspace, can } = useWorkspace();
  const { presence, onlineCount } = usePresence();
  const { activities } = useActivityFeed(10);
  const [activeTab, setActiveTab] = useState('members');

  if (!currentWorkspace) {
    return (
      <div className={`team-panel bg-gray-800 rounded-lg p-4 ${className}`}>
        <div className="text-gray-500 text-center">
          Select a workspace to see team activity
        </div>
      </div>
    );
  }

  return (
    <div className={`team-panel bg-gray-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h3 className="font-medium text-white">{currentWorkspace.name}</h3>
        <span className="text-xs text-green-400 flex items-center gap-1">
          <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          {onlineCount + 1} online
        </span>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-700">
        <button
          onClick={() => setActiveTab('members')}
          className={`flex-1 py-2 text-sm ${
            activeTab === 'members'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Members
        </button>
        <button
          onClick={() => setActiveTab('activity')}
          className={`flex-1 py-2 text-sm ${
            activeTab === 'activity'
              ? 'text-blue-400 border-b-2 border-blue-400'
              : 'text-gray-400 hover:text-gray-300'
          }`}
        >
          Activity
        </button>
      </div>

      {/* Content */}
      <div className="p-4 max-h-96 overflow-y-auto">
        {activeTab === 'members' ? (
          <MemberList />
        ) : (
          <ActivityList activities={activities} />
        )}
      </div>

      {/* Invite button */}
      {can(Permissions.MEMBER_INVITE) && activeTab === 'members' && (
        <div className="p-4 border-t border-gray-700">
          <InviteMemberButton />
        </div>
      )}
    </div>
  );
}

/**
 * List of workspace members
 */
function MemberList() {
  const { currentWorkspace, currentUser } = useWorkspace();
  const { presence } = usePresence();

  const members = currentWorkspace.getMembers();
  const presenceMap = new Map(presence.map(p => [p.userId, p]));

  return (
    <div className="space-y-2">
      {members.map(member => {
        const userPresence = presenceMap.get(member.userId);
        const isOnline = userPresence?.status === 'online';
        const isCurrentUser = member.userId === currentUser?.id;

        return (
          <div
            key={member.userId}
            className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-700/50"
          >
            {/* Avatar */}
            <div className="relative">
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center text-sm">
                {member.userId.charAt(0).toUpperCase()}
              </div>
              {(isOnline || isCurrentUser) && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border-2 border-gray-800" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="text-sm text-white truncate">
                {member.userId}
                {isCurrentUser && (
                  <span className="text-gray-500 ml-1">(you)</span>
                )}
              </div>
              <div className="text-xs text-gray-500 capitalize">
                {member.role}
              </div>
            </div>

            {/* Cursor indicator */}
            {userPresence?.cursor && (
              <div className="text-xs text-gray-500">
                Viewing
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

/**
 * Activity feed list
 */
function ActivityList({ activities }) {
  if (activities.length === 0) {
    return (
      <div className="text-gray-500 text-center py-4">
        No recent activity
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map(activity => (
        <div key={activity.id} className="flex gap-3 text-sm">
          <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-xs">
            {activity.userId.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <div className="text-gray-300">
              <span className="text-white">{activity.userId}</span>{' '}
              {activity.description}
            </div>
            <div className="text-xs text-gray-500 mt-0.5">
              {activity.timeAgo}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Invite member button and modal
 */
function InviteMemberButton() {
  const { inviteMember } = useWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(UserRoles.VIEWER);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInvite = async () => {
    if (!email) return;

    setIsSubmitting(true);
    const result = await inviteMember(email, role);
    setIsSubmitting(false);

    if (result) {
      setEmail('');
      setIsOpen(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-sm transition-colors"
      >
        Invite Team Member
      </button>
    );
  }

  return (
    <div className="space-y-3">
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
      />

      <select
        value={role}
        onChange={(e) => setRole(e.target.value)}
        className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
      >
        <option value={UserRoles.VIEWER}>Viewer - Can view and comment</option>
        <option value={UserRoles.EDITOR}>Editor - Can create and edit</option>
        <option value={UserRoles.ADMIN}>Admin - Can manage team</option>
      </select>

      <div className="flex gap-2">
        <button
          onClick={() => setIsOpen(false)}
          className="flex-1 py-2 px-4 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleInvite}
          disabled={!email || isSubmitting}
          className="flex-1 py-2 px-4 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white rounded-lg text-sm transition-colors"
        >
          {isSubmitting ? 'Inviting...' : 'Send Invite'}
        </button>
      </div>
    </div>
  );
}

/**
 * Presence cursors overlay
 */
export function PresenceCursors({ containerRef }) {
  const { presence, currentUser } = useWorkspace();

  // Filter to users with cursor positions
  const cursors = presence.filter(
    p => p.cursor && p.userId !== currentUser?.id
  );

  if (cursors.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {cursors.map(p => (
        <div
          key={p.userId}
          className="absolute transition-all duration-100"
          style={{
            left: p.cursor.x,
            top: p.cursor.y,
            transform: 'translate(-2px, -2px)'
          }}
        >
          {/* Cursor */}
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-lg"
          >
            <path
              d="M5 3L19 12L12 14L9 21L5 3Z"
              fill="#3b82f6"
              stroke="#1e3a8a"
              strokeWidth="1"
            />
          </svg>
          {/* Name tag */}
          <div className="ml-4 -mt-1 px-2 py-0.5 bg-blue-500 rounded text-xs text-white whitespace-nowrap">
            {p.userId}
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Comments panel for paper/visualization
 */
export function CommentsPanel({ paperId, className = '' }) {
  const { comments, addComment, collaboratorCount } = usePaperCollaboration(paperId);
  const [newComment, setNewComment] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    addComment(newComment.trim());
    setNewComment('');
  };

  return (
    <div className={`comments-panel bg-gray-800 rounded-lg ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-700">
        <h4 className="font-medium text-white">
          Comments ({comments.length})
        </h4>
        {collaboratorCount > 0 && (
          <span className="text-xs text-gray-400">
            {collaboratorCount} viewing
          </span>
        )}
      </div>

      {/* Comments list */}
      <div className="p-4 max-h-64 overflow-y-auto space-y-4">
        {comments.length === 0 ? (
          <div className="text-gray-500 text-center py-4 text-sm">
            No comments yet. Be the first!
          </div>
        ) : (
          comments.map(comment => (
            <div key={comment.id} className="flex gap-3">
              <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center text-xs">
                {comment.authorId.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="flex items-baseline gap-2">
                  <span className="text-sm text-white">{comment.authorId}</span>
                  <span className="text-xs text-gray-500">
                    {formatTimeAgo(comment.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-gray-300 mt-1">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New comment form */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!newComment.trim()}
            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 text-white rounded-lg text-sm transition-colors"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  );
}

/**
 * Format timestamp helper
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
 * Workspace selector dropdown
 */
export function WorkspaceSelector({ className = '' }) {
  const { workspaces, currentWorkspace, selectWorkspace, createWorkspace } = useWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = () => {
    if (!newName.trim()) return;
    createWorkspace({ name: newName.trim() });
    setNewName('');
    setIsCreating(false);
  };

  return (
    <div className={`workspace-selector relative ${className}`}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg text-white text-sm transition-colors"
      >
        <span className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-xs">
          {currentWorkspace?.name.charAt(0).toUpperCase() || '?'}
        </span>
        <span>{currentWorkspace?.name || 'Select Workspace'}</span>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1 w-64 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50">
          {/* Existing workspaces */}
          <div className="p-2 max-h-48 overflow-y-auto">
            {workspaces.map(ws => (
              <button
                key={ws.id}
                onClick={() => {
                  selectWorkspace(ws.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-left transition-colors ${
                  ws.id === currentWorkspace?.id
                    ? 'bg-blue-500/20 text-blue-400'
                    : 'hover:bg-gray-700 text-white'
                }`}
              >
                <span className="w-6 h-6 bg-gray-600 rounded flex items-center justify-center text-xs">
                  {ws.name.charAt(0).toUpperCase()}
                </span>
                <span className="flex-1 truncate">{ws.name}</span>
                <span className="text-xs text-gray-500">
                  {ws.stats.memberCount}
                </span>
              </button>
            ))}
          </div>

          {/* Create new */}
          <div className="p-2 border-t border-gray-700">
            {isCreating ? (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Workspace name"
                  className="flex-1 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-sm text-white focus:outline-none focus:border-blue-500"
                  autoFocus
                />
                <button
                  onClick={handleCreate}
                  className="px-2 py-1 bg-blue-500 text-white rounded text-sm"
                >
                  Create
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsCreating(true)}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-700 rounded-lg text-sm text-gray-400"
              >
                <span className="w-6 h-6 border border-dashed border-gray-600 rounded flex items-center justify-center text-lg">
                  +
                </span>
                Create workspace
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default {
  TeamPanel,
  PresenceCursors,
  CommentsPanel,
  WorkspaceSelector
};
