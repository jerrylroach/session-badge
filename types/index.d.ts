export type SessionBadge = {
  id: string
  model: string
  cwd: string
}

declare module 'claude-code' {
  interface PluginState {
    'session-badge': { badge: SessionBadge | null; isHidden: boolean }
  }
}
