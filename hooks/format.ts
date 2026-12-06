// Pure formatting helpers: no engine calls, so they are tested directly.

export type BadgeFormat = 'id' | 'id-model' | 'id-model-cwd'

export type BadgeOptions = {
  format: BadgeFormat
  idLength: number
  cwdSegments: number
}

export type Info = { id: string; model: string; cwd: string }

export const DEFAULTS: BadgeOptions = {
  format: 'id-model-cwd',
  idLength: 8,
  cwdSegments: 1,
}

const FORMATS: readonly string[] = ['id', 'id-model', 'id-model-cwd']

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = typeof value === 'number' ? Math.floor(value) : Number.NaN
  if (!Number.isFinite(n)) return fallback
  return Math.min(max, Math.max(min, n))
}

/** Reads userConfig values (any shape) into safe options. */
export function readOptions(raw: Readonly<Record<string, unknown>>): BadgeOptions {
  const format = typeof raw.format === 'string' && FORMATS.includes(raw.format)
    ? (raw.format as BadgeFormat)
    : DEFAULTS.format
  return {
    format,
    idLength: clampInt(raw.idLength, 4, 36, DEFAULTS.idLength),
    cwdSegments: clampInt(raw.cwdSegments, 1, 8, DEFAULTS.cwdSegments),
  }
}

export function shortId(id: string, length: number): string {
  return id.slice(0, length)
}

/** Last `segments` path segments, with no leading slash and no home prefix. */
export function shortCwd(cwd: string, segments: number): string {
  const parts = cwd.split(/[\\/]+/).filter(p => p !== '')
  if (parts.length === 0) return '/'
  return parts.slice(-segments).join('/')
}

export function badgeText(info: Info, options: BadgeOptions): string {
  const pieces = [shortId(info.id, options.idLength)]
  if (options.format !== 'id' && info.model !== '') pieces.push(info.model)
  if (options.format === 'id-model-cwd') pieces.push(shortCwd(info.cwd, options.cwdSegments))
  return pieces.join(' · ')
}

/** The ready-to-paste lines `/session-id` prints. */
export function pasteLines(info: Info): string[] {
  return [
    `session: ${info.id}`,
    `claude --resume ${info.id}`,
    `**Claude session:** \`${info.id}\` (${info.model || 'unknown model'}, \`${shortCwd(info.cwd, 2)}\`)`,
  ]
}

export function commandText(info: Info): string {
  return [`Session id: ${info.id}`, '', ...pasteLines(info), '', 'Resume works once the session has run at least one prompt.'].join('\n')
}
