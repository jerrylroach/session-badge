# session-badge

A Claude Code mod that makes the session id easy to see, copy and quote. It draws a small badge above the prompt (and/or in the terminal status line) with a short session id, the model and the working directory, and adds a `/session-id` command that prints the full id plus lines ready to paste into a ticket, chat or note.

## Install

At the prompt of a terminal session:

```
/plugin install session-badge --marketplace jerrylroach/session-badge
```

From a shell:

```
claude plugin install session-badge --marketplace jerrylroach/session-badge
```

Answer `y` to add the marketplace, pick a scope, then set the options (or accept the defaults).

## What you get

- A band above the prompt: `session 3f2a9c1d · <model> · <directory>` with `Copy id` and `Hide` buttons.
- Optionally the same text appended to the terminal status line.
- `/session-id`: prints the full id and three ready-to-paste lines:

```
session: <id>
claude --resume <id>
**Claude session:** `<id>` (<model>, `<dir>`)
```

`claude --resume <id>` works once the session has run at least one prompt.

## Options

| Option | Values | Default | Meaning |
| --- | --- | --- | --- |
| `format` | `id`, `id-model`, `id-model-cwd` | `id-model-cwd` | What the badge shows |
| `idLength` | 4 to 36 | 8 | Leading characters of the id shown |
| `cwdSegments` | 1 to 8 | 1 | Trailing path segments of the directory shown |
| `placement` | `band`, `statusline`, `both` | `band` | Where the badge appears |

Out-of-range numbers are clamped; unknown values fall back to the default. The working directory is shown by trailing segments only, never the full path.

## How it works

The badge is refreshed at session start, on each prompt and when a turn completes, and kept in `$.state` (survives a hot reload) and `$.store` (survives the process). The id changes after `/clear`, so the band shows the new id from the next prompt on.

## Development

```
# tsconfig: copy the one in the header of the engine's claude-code.d.ts, kept outside this folder
claude plugin validate .
claude plugin test .
```

## Status

Early access: the Claude Code mod API may change between releases. Verified with the engine's validator and test kit; the visual result in a live session is not part of the automated checks.

## License

MIT

## CI

The GitHub workflow only checks that the manifests are valid JSON, the hooks module exists and no absolute home paths are committed. The engine-backed checks (`claude plugin validate`, `claude plugin test`, the type check) need the Claude Code CLI and are run locally.
