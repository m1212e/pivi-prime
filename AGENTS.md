# Amazon Prime Video, a pivi app

This is an app for pivi, a TV box. It is a small program that the pivi host runs in a sandbox and
talks to over JSON-RPC on stdin/stdout. It sends data (screens as a tree of nodes), and the host
renders everything.

**Read `node_modules/@pivi/sdk/skills/pivi-app/SKILL.md` first.** It is the guide to building a
pivi app, and `node_modules/@pivi/sdk/skills/pivi-app/references/protocol.md` is the exact
protocol. The comments in `node_modules/@pivi/sdk/src/*.ts` are the specification of every field.

## Files

- `manifest.json`: what the app is and which features it implements. Only `screen`, and
  deliberately no `network` permission: the app reaches nothing, it only hands links to the phone.
- `service.ts`: everything specific to Prime Video: the links the phone opens and the search URL.
- `strings.ts`: the app's text in English and German, written around the service's name.
- `screen.ts`: the one screen (`browse`) as plain data, built from the app's state. Pure, tested
  in `screen.spec.ts`.
- `main.ts`: connects the app to pivi with `defineApp`, routes UI events and sends searches to
  the phone.

`main.ts`, `screen.ts`, `screen.spec.ts` and `strings.ts` are the same in the Netflix, Prime
Video and Disney+ apps; only `service.ts` differs. Keep them in step.

## What the app does

A sidebar with three sections:

- **Watch**: buttons that open Prime Video's start page and shortcuts (the watchlist) on the paired phone,
  through the `openOnPhone` action, so the host shows an error on the button when no phone is
  paired.
- **Search**: a search field on the TV. Submitting sends the results page to the phone
  (`app.openOnPhone`, skipped when it would hit the host's 5 second limit, then the screen asks for
  a press instead) and keeps the last few searches as buttons, in memory only.
- **Why not on the TV?**: the honest explanation.

## What is missing, and why

A real catalog would need Prime Video's private, account-gated API, and playback a Widevine-DRM
capable player, which pivi's player is not: the license exchange only works for clients Prime Video
has approved. No open source player streams Prime Video for this reason. The phone links are plain
https URLs; if Prime Video changes its paths (search especially), update `service.ts`.

## Commands

- `bun install`
- `bun run dev`: run the app against a fake pivi host. Try `status`, `screen main`, `problems`.
- `bun run validate`: static checks. `bun test`, `bun run typecheck`.
- `bun run image`: bundle the app and build its image from `Containerfile` with buildah (or podman).
- `bun run publish -- <registry>/<repository>`: build and push to any OCI registry, tagged with
  the manifest version and `latest`.

## Tools for agents

`pivi-app mcp` serves the dev harness as MCP tools (validate, start, status, screen, event,
problems, logs, build), registered for Claude Code in `.mcp.json`.
`bun run dev -- --preview` also shows the screens in a browser.

## Rules

- The app is bundled into one file with tsdown and runs on Node (`Containerfile`), and
  `bun run dev` runs that same bundle on Node. Use web standards and `node:` built-ins: no
  `Bun.*`, no `Deno.*`. Bun is the package manager and test runner, not an API.
- Never write to stdout: it is the protocol channel. Use `app.log` or `console.error`.
- Declare a feature for every handler you add.
- Run `bun run dev` and check `problems` after every change that touches what the app publishes.
