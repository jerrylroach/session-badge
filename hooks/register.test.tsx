import { expect, test } from 'claude-code/testing'

const ID = '3f2a9c1d-7b4e-4c55-9a10-0123456789ab'
const BAND = {
  plugin: 'session-badge',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 4,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 4 },
    view: {},
  },
} as const

test('/session-id answers the full id and paste lines', async ($, on) => {
  on('session.id', () => ({ value: ID }))
  on('session.model', () => ({ value: 'model-x' }))
  on('session.cwd', () => ({ value: '/work/projects/demo' }))
  on('command.register', () => ({ value: { command: 'session-id' } }))
  on('store.set', () => ({ value: undefined }))

  const result = await $.command.run({
    command: 'session-id',
    args: '',
    origin: { kind: 'composer' },
    presentation: { isFullscreen: false, columns: 80 },
  })

  expect(result.text?.includes(`session: ${ID}`)).toBe(true)
  expect(result.text?.includes(`claude --resume ${ID}`)).toBe(true)
  expect(result.text?.includes('**Claude session:**')).toBe(true)
})

test('the band shows the short id after a session starts', async ($, on) => {
  on('session.id', () => ({ value: ID }))
  on('session.model', () => ({ value: 'model-x' }))
  on('session.cwd', () => ({ value: '/work/projects/demo' }))
  on('command.register', () => ({ value: { command: 'session-id' } }))
  on('store.set', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/work/projects/demo', surface: 'desktop', isInteractive: true })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  const text = await ui.find({ type: 'Text', text: /3f2a9c1d/ })
  expect(text?.text?.includes('3f2a9c1d · model-x · demo')).toBe(true)
  expect(await ui.find({ key: 'copy' })).toBeDefined()
  await ui.unmount()
})
