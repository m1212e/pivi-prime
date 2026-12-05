# Amazon Prime Video, a pivi app

This is an app for pivi, a TV box. It is a small program that the pivi host runs in a sandbox and
talks to over JSON-RPC on stdin/stdout. It sends data (screens as a tree of nodes), and the host
renders everything.

**Read `node_modules/@pivi/sdk/skills/pivi-app/SKILL.md` first.** It is the guide to building a
pivi app, and `node_modules/@pivi/sdk/skills/pivi-app/references/protocol.md` is the exact
protocol. The comments in `node_modules/@pivi/sdk/src/*.ts` are the specification of every field.

## Files

- `manifest.json`: what the app is and which features it implements. Deliberately no `network`
  permission: the app doesn't reach anything yet.
- `main.ts`: connects the app to pivi with `defineApp` and publishes the status screen.

## What is implemented, what is missing

The screen the app publishes explains it, and it is the whole app so far: A real catalog needs Amazon's private, account-gated API plus a Widevine-DRM
capable player, which pivi doesn't have.

A real version would add a `catalog.ts` talking to the service's endpoints (each host listed in
the manifest's `network.domains`), screens to browse and search it, the `dashboard` and
`playback` features, and sign-in. The playback feature additionally needs pivi's player to
support Widevine DRM, which it does not today.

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
