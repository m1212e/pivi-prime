# Amazon Prime Video

Prime Video on the TV, as far as it can go: a shortcut from the TV to Prime Video on your phone. An app for
[pivi](https://github.com/m1212e/pivi).

Prime Video has no public API and every stream it serves is Widevine-DRM protected, which pivi's
player cannot decrypt. So the app doesn't pretend to be a catalog. It opens Prime Video on the
paired phone instead (the start page, the watchlist, and a search typed on the TV), in Prime Video's own
app when it is installed, and explains why it can't play on the TV. See `AGENTS.md`.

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
