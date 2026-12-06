import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { SessionBadge } from '../types'
import { badgeText, commandText, pasteLines, readOptions } from './format'

const badge = atom({ plugin: 'session-badge', key: 'badge' } as const, null)
const isHidden = atom({ plugin: 'session-badge', key: 'isHidden' } as const, false)

type Engine = EngineInterface

async function refresh($: Engine): Promise<SessionBadge> {
  const info: SessionBadge = {
    id: await $.session.id(),
    model: await $.session.model(),
    cwd: await $.session.cwd(),
  }
  // State survives a hot reload; the store survives the process.
  await update($, badge, () => info)
  await $.store.set('last', info)
  return info
}

export const register: Register = (on, rawOptions) => {
  const options = readOptions(rawOptions)
  const showBand = rawOptions.placement !== 'statusline'
  const showStatus = rawOptions.placement === 'statusline' || rawOptions.placement === 'both'

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'session-id',
      description: 'Show the full session id and ready-to-paste lines',
    })
    await refresh($)
    return next(e)
  })

  // The id changes after /clear without a session.start, so refresh when work resumes.
  on('prompt.submit', async ($, e, next) => {
    // The badge must never get in the way of a prompt.
    await refresh($).catch(() => undefined)
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    await refresh($).catch(() => undefined)
    return next(e)
  })

  on('command.run', { command: 'session-id' }, async $ => {
    const info = await refresh($)
    return { text: commandText(info), isTextDisplayOnly: true }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const info = await read($, badge)
    if (!showBand || e.props.hasSurvey || info === null || (await read($, isHidden))) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    const line = pasteLines(info)[0] ?? ''

    return (
      <Box>
        <Text dimColor>session {badgeText(info, options)} </Text>
        <Button
          key="copy"
          label="Copy id"
          onPress={() => $.ui.copy({ text: line, surface: e.surface })}
        />
        <Button key="hide" label="Hide" onPress={() => update($, isHidden, () => true)} />
      </Box>
    )
  })

  on('ui.render', { component: 'StatusLine' }, async ($, e, next) => {
    const info = await read($, badge)
    if (!showStatus || info === null) return next(e)
    const text = badgeText(info, options)
    const joined = e.props.text === null || e.props.text === '' ? text : `${e.props.text} · ${text}`
    return next({ ...e, props: { ...e.props, text: joined } })
  })
}
