# Amazon Prime Video

Catalog status screen for the TV. An app for [pivi](https://github.com/m1212e/pivi).

This app is a status screen, not a catalog: Amazon Prime Video has no public API and every stream it serves
is Widevine-DRM protected, which pivi's player cannot decrypt. See `AGENTS.md` for what a real
version would need.

```sh
bun install
bun run dev        # run against a fake pivi host, type "help" for commands
bun run validate   # static checks
bun test
bun run image      # bundle the app and build its image with buildah (or podman)
```

Install the published image in pivi with `ghcr.io/m1212e/pivi-prime`. A version tag (`v*`)
publishes it from CI (`.github/workflows/publish.yml`). To install your own build, publish
it to any OCI registry and enter the printed reference on pivi's Apps page:

```sh
bun run publish -- ghcr.io/<you>/pivi-prime
```

The image is described by `Containerfile`: your `main.ts`, bundled with tsdown into one
file, on Node, for linux/amd64 and linux/arm64.
