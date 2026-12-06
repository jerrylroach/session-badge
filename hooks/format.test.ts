import { describe, expect, test } from 'claude-code/testing'

import { badgeText, commandText, pasteLines, readOptions, shortCwd, shortId } from './format'

const ID = '3f2a9c1d-7b4e-4c55-9a10-0123456789ab'
const INFO = { id: ID, model: 'model-x', cwd: '/work/projects/demo' }

describe('formatting', () => {
  test('shortId takes the leading characters', async () => {
    expect(shortId(ID, 8)).toBe('3f2a9c1d')
    expect(shortId('abc', 8)).toBe('abc')
  })

  test('shortCwd keeps trailing segments only', async () => {
    expect(shortCwd('/work/projects/demo', 1)).toBe('demo')
    expect(shortCwd('/work/projects/demo', 2)).toBe('projects/demo')
    expect(shortCwd('/work/projects/demo/', 1)).toBe('demo')
    expect(shortCwd('C:\\work\\demo', 1)).toBe('demo')
    expect(shortCwd('/', 1)).toBe('/')
  })

  test('badgeText follows the format', async () => {
    const base = { idLength: 8, cwdSegments: 1 }
    expect(badgeText(INFO, { ...base, format: 'id' })).toBe('3f2a9c1d')
    expect(badgeText(INFO, { ...base, format: 'id-model' })).toBe('3f2a9c1d · model-x')
    expect(badgeText(INFO, { ...base, format: 'id-model-cwd' })).toBe('3f2a9c1d · model-x · demo')
  })

  test('badgeText honours id length and skips an empty model', async () => {
    expect(
      badgeText({ ...INFO, model: '' }, { format: 'id-model-cwd', idLength: 4, cwdSegments: 2 }),
    ).toBe('3f2a · projects/demo')
  })

  test('readOptions clamps and falls back', async () => {
    expect(readOptions({})).toEqual({ format: 'id-model-cwd', idLength: 8, cwdSegments: 1 })
    expect(readOptions({ format: 'nope', idLength: 1, cwdSegments: 99 })).toEqual({
      format: 'id-model-cwd',
      idLength: 4,
      cwdSegments: 8,
    })
    expect(readOptions({ format: 'id', idLength: 100, cwdSegments: 'x' })).toEqual({
      format: 'id',
      idLength: 36,
      cwdSegments: 1,
    })
  })

  test('pasteLines and commandText carry the full id', async () => {
    const lines = pasteLines(INFO)
    expect(lines[0]).toBe(`session: ${ID}`)
    expect(lines[1]).toBe(`claude --resume ${ID}`)
    expect(lines[2]).toBe(`**Claude session:** \`${ID}\` (model-x, \`projects/demo\`)`)
    expect(commandText(INFO).includes(`Session id: ${ID}`)).toBe(true)
  })
})
