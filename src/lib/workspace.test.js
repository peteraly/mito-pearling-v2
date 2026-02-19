// Unit tests for workspace.js
import { describe, it, expect, beforeEach } from 'vitest';
import {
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
  getWorkspaceStore,
  resetWorkspaceStore
} from './workspace';

describe('UserRoles', () => {
  it('should have all expected roles', () => {
    expect(UserRoles.OWNER).toBe('owner');
    expect(UserRoles.ADMIN).toBe('admin');
    expect(UserRoles.EDITOR).toBe('editor');
    expect(UserRoles.VIEWER).toBe('viewer');
  });
});

describe('hasPermission', () => {
  it('should grant owner all permissions', () => {
    expect(hasPermission(UserRoles.OWNER, Permissions.WORKSPACE_DELETE)).toBe(true);
    expect(hasPermission(UserRoles.OWNER, Permissions.MEMBER_INVITE)).toBe(true);
    expect(hasPermission(UserRoles.OWNER, Permissions.PAPER_CREATE)).toBe(true);
  });

  it('should restrict viewer permissions', () => {
    expect(hasPermission(UserRoles.VIEWER, Permissions.WORKSPACE_DELETE)).toBe(false);
    expect(hasPermission(UserRoles.VIEWER, Permissions.PAPER_CREATE)).toBe(false);
    expect(hasPermission(UserRoles.VIEWER, Permissions.VIZ_EXPORT)).toBe(true);
    expect(hasPermission(UserRoles.VIEWER, Permissions.COMMENT_CREATE)).toBe(true);
  });

  it('should allow editor to create/edit', () => {
    expect(hasPermission(UserRoles.EDITOR, Permissions.PAPER_CREATE)).toBe(true);
    expect(hasPermission(UserRoles.EDITOR, Permissions.VIZ_EDIT)).toBe(true);
    expect(hasPermission(UserRoles.EDITOR, Permissions.MEMBER_INVITE)).toBe(false);
  });

  it('should return false for invalid role', () => {
    expect(hasPermission('invalid', Permissions.PAPER_CREATE)).toBe(false);
  });
});

describe('createUser', () => {
  it('should create user with required fields', () => {
    const user = createUser({
      email: 'test@example.com',
      name: 'Test User'
    });

    expect(user.email).toBe('test@example.com');
    expect(user.name).toBe('Test User');
    expect(user.id).toBeDefined();
    expect(user.createdAt).toBeDefined();
  });

  it('should use custom id if provided', () => {
    const user = createUser({
      id: 'custom-id',
      email: 'test@example.com',
      name: 'Test User'
    });

    expect(user.id).toBe('custom-id');
  });
});

describe('createWorkspace', () => {
  it('should create workspace with owner', () => {
    const workspace = createWorkspace({
      name: 'Research Lab',
      ownerId: 'user-1'
    });

    expect(workspace.name).toBe('Research Lab');
    expect(workspace.members['user-1']).toBeDefined();
    expect(workspace.members['user-1'].role).toBe(UserRoles.OWNER);
    expect(workspace.stats.memberCount).toBe(1);
  });

  it('should use default settings', () => {
    const workspace = createWorkspace({
      name: 'Test',
      ownerId: 'user-1'
    });

    expect(workspace.settings.defaultComplexity).toBe('standard');
    expect(workspace.settings.allowGuestAccess).toBe(false);
  });

  it('should allow custom settings', () => {
    const workspace = createWorkspace({
      name: 'Test',
      ownerId: 'user-1',
      settings: { defaultComplexity: 'expert' }
    });

    expect(workspace.settings.defaultComplexity).toBe('expert');
  });
});

describe('Workspace class', () => {
  let workspace;

  beforeEach(() => {
    workspace = new Workspace(createWorkspace({
      name: 'Test Workspace',
      ownerId: 'owner-1'
    }));
  });

  describe('addMember', () => {
    it('should add a new member', () => {
      workspace.addMember('user-2', UserRoles.EDITOR);

      expect(workspace.members['user-2']).toBeDefined();
      expect(workspace.members['user-2'].role).toBe(UserRoles.EDITOR);
      expect(workspace.stats.memberCount).toBe(2);
    });

    it('should throw if user is already a member', () => {
      expect(() => workspace.addMember('owner-1', UserRoles.ADMIN))
        .toThrow('User is already a member');
    });
  });

  describe('removeMember', () => {
    beforeEach(() => {
      workspace.addMember('user-2', UserRoles.EDITOR);
    });

    it('should remove a member', () => {
      workspace.removeMember('user-2');

      expect(workspace.members['user-2']).toBeUndefined();
      expect(workspace.stats.memberCount).toBe(1);
    });

    it('should throw if removing owner', () => {
      expect(() => workspace.removeMember('owner-1'))
        .toThrow('Cannot remove workspace owner');
    });

    it('should throw if user is not a member', () => {
      expect(() => workspace.removeMember('unknown'))
        .toThrow('User is not a member');
    });
  });

  describe('setMemberRole', () => {
    beforeEach(() => {
      workspace.addMember('user-2', UserRoles.VIEWER);
    });

    it('should update member role', () => {
      workspace.setMemberRole('user-2', UserRoles.EDITOR);

      expect(workspace.members['user-2'].role).toBe(UserRoles.EDITOR);
    });

    it('should throw if demoting owner', () => {
      expect(() => workspace.setMemberRole('owner-1', UserRoles.ADMIN))
        .toThrow('Cannot demote workspace owner');
    });
  });

  describe('userHasPermission', () => {
    it('should check permissions for members', () => {
      workspace.addMember('user-2', UserRoles.VIEWER);

      expect(workspace.userHasPermission('owner-1', Permissions.WORKSPACE_DELETE)).toBe(true);
      expect(workspace.userHasPermission('user-2', Permissions.WORKSPACE_DELETE)).toBe(false);
    });

    it('should return false for non-members', () => {
      expect(workspace.userHasPermission('unknown', Permissions.VIZ_EXPORT)).toBe(false);
    });
  });

  describe('serialization', () => {
    it('should export to JSON', () => {
      const json = workspace.toJSON();

      expect(json.id).toBeDefined();
      expect(json.name).toBe('Test Workspace');
      expect(json.members).toBeDefined();
    });

    it('should import from JSON', () => {
      const json = workspace.toJSON();
      const restored = Workspace.fromJSON(json);

      expect(restored.name).toBe(workspace.name);
      expect(restored.getMember('owner-1').role).toBe(UserRoles.OWNER);
    });
  });
});

describe('createPaper', () => {
  it('should create paper with required fields', () => {
    const paper = createPaper({
      workspaceId: 'ws-1',
      title: 'Mitochondrial Dynamics',
      authorId: 'user-1'
    });

    expect(paper.workspaceId).toBe('ws-1');
    expect(paper.title).toBe('Mitochondrial Dynamics');
    expect(paper.authorId).toBe('user-1');
    expect(paper.status).toBe('draft');
    expect(paper.visualizations).toEqual([]);
  });
});

describe('createVisualization', () => {
  it('should create visualization with version history', () => {
    const spec = { panelId: 1, title: 'Test' };
    const viz = createVisualization({
      paperId: 'paper-1',
      spec,
      authorId: 'user-1'
    });

    expect(viz.paperId).toBe('paper-1');
    expect(viz.spec).toEqual(spec);
    expect(viz.version).toBe(1);
    expect(viz.history).toHaveLength(1);
    expect(viz.history[0].spec).toEqual(spec);
  });
});

describe('createComment', () => {
  it('should create comment with position', () => {
    const comment = createComment({
      targetType: 'visualization',
      targetId: 'viz-1',
      authorId: 'user-1',
      content: 'Great visualization!',
      position: { x: 100, y: 200 }
    });

    expect(comment.targetType).toBe('visualization');
    expect(comment.content).toBe('Great visualization!');
    expect(comment.position).toEqual({ x: 100, y: 200 });
    expect(comment.resolved).toBe(false);
  });

  it('should create reply to comment', () => {
    const reply = createComment({
      targetType: 'visualization',
      targetId: 'viz-1',
      authorId: 'user-2',
      content: 'Thanks!',
      parentId: 'comment-1'
    });

    expect(reply.parentId).toBe('comment-1');
  });
});

describe('createPresence', () => {
  it('should create presence with cursor', () => {
    const presence = createPresence({
      userId: 'user-1',
      workspaceId: 'ws-1',
      currentPaper: 'paper-1',
      cursor: { x: 500, y: 300 }
    });

    expect(presence.userId).toBe('user-1');
    expect(presence.currentPaper).toBe('paper-1');
    expect(presence.cursor).toEqual({ x: 500, y: 300 });
    expect(presence.status).toBe('online');
  });
});

describe('WorkspaceStore', () => {
  let store;

  beforeEach(() => {
    store = resetWorkspaceStore();
  });

  describe('user management', () => {
    it('should register and retrieve users', () => {
      const user = store.registerUser({
        email: 'test@example.com',
        name: 'Test User'
      });

      expect(store.getUser(user.id)).toEqual(user);
    });
  });

  describe('workspace management', () => {
    let user;

    beforeEach(() => {
      user = store.registerUser({
        email: 'owner@example.com',
        name: 'Owner'
      });
    });

    it('should create and retrieve workspaces', () => {
      const workspace = store.createWorkspace({
        name: 'Research Lab',
        ownerId: user.id
      });

      expect(store.getWorkspace(workspace.id)).toBeDefined();
      expect(store.getUserWorkspaces(user.id)).toHaveLength(1);
    });
  });

  describe('paper management', () => {
    let workspace;

    beforeEach(() => {
      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      workspace = store.createWorkspace({ name: 'Lab', ownerId: user.id });
    });

    it('should create and retrieve papers', () => {
      const paper = store.createPaper({
        workspaceId: workspace.id,
        title: 'Test Paper',
        authorId: Object.keys(workspace.members)[0]
      });

      expect(store.getPaper(paper.id)).toBeDefined();
      expect(store.getWorkspacePapers(workspace.id)).toHaveLength(1);
    });

    it('should update workspace stats on paper creation', () => {
      store.createPaper({
        workspaceId: workspace.id,
        title: 'Test Paper',
        authorId: Object.keys(workspace.members)[0]
      });

      const updated = store.getWorkspace(workspace.id);
      expect(updated.stats.paperCount).toBe(1);
    });
  });

  describe('event system', () => {
    it('should notify listeners on events', () => {
      const events = [];
      store.subscribe((event, data) => events.push({ event, data }));

      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      store.createWorkspace({ name: 'Lab', ownerId: user.id });

      expect(events.some(e => e.event === 'workspace_created')).toBe(true);
    });

    it('should allow unsubscribing', () => {
      const events = [];
      const unsubscribe = store.subscribe((event) => events.push(event));

      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      unsubscribe();
      store.createWorkspace({ name: 'Lab', ownerId: user.id });

      expect(events).not.toContain('workspace_created');
    });
  });

  describe('activity logging', () => {
    it('should log activities on paper creation', () => {
      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      const workspace = store.createWorkspace({ name: 'Lab', ownerId: user.id });

      store.createPaper({
        workspaceId: workspace.id,
        title: 'Test Paper',
        authorId: user.id
      });

      const activities = store.getWorkspaceActivities(workspace.id);
      expect(activities.some(a => a.action === 'paper_created')).toBe(true);
    });
  });

  describe('presence management', () => {
    it('should track user presence', () => {
      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      const workspace = store.createWorkspace({ name: 'Lab', ownerId: user.id });

      store.updatePresence({
        userId: user.id,
        workspaceId: workspace.id,
        cursor: { x: 100, y: 200 }
      });

      const presence = store.getWorkspacePresence(workspace.id);
      expect(presence).toHaveLength(1);
      expect(presence[0].cursor).toEqual({ x: 100, y: 200 });
    });
  });

  describe('export/import', () => {
    it('should export and import all data', () => {
      const user = store.registerUser({ email: 'test@example.com', name: 'Test' });
      store.createWorkspace({ name: 'Lab', ownerId: user.id });

      const exported = store.exportAll();
      expect(exported.workspaces).toHaveLength(1);
      expect(exported.users).toHaveLength(1);

      const newStore = resetWorkspaceStore();
      newStore.importAll(exported);

      expect(newStore.getUserWorkspaces(user.id)).toHaveLength(1);
    });
  });
});
