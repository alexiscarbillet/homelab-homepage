# homelab-homepage

A private homelab landing page based on [Dashy](https://github.com/Lissy93/dashy), with a custom service catalog and operational telemetry.

## Scope

- Central links to homelab services and the custom `homelab-*` apps.
- K3s cluster status links and health indicators.
- Pi-hole and server monitoring widgets (planned with the Raspberry Pi).
- Prometheus metrics at `/metrics` and structured JSON server logs.

## Configuration

- The links are in `user-data/conf.yml`, baked into the image: to change one, edit the file and merge. Saving from the browser is off (`preventWriteToDisk`).
- Icons are local SVGs: add one in `tools/make_icons.py` and run it.
- Never put a password or API key in `conf.yml`: it is served to the browser.
- Status dots are off (`statusCheck: false`): the pod has no client certificate, so every site would look down.

## Deployment

`homelab-publish.yml` tests and pushes `ghcr.io/<owner>/homelab-homepage:sha-<commit>` on each push to main. The cluster runs it with a read-only root filesystem, no capabilities and `DISABLE_PROXY_ENDPOINTS=true` (no outbound requests).

## Development

This project uses Node.js 24 and Yarn 1. Install dependencies with `corepack yarn install`, then run:

```sh
corepack yarn dev
corepack yarn test
corepack yarn build
```

For frontend development, `corepack yarn dev` serves Vite at `http://localhost:5173`. To run the production server (including telemetry), build and start it:

```sh
corepack yarn build
corepack yarn start
```

The production server listens at `http://localhost:4000` and exposes `/healthz` and Prometheus metrics at `/metrics`. Restrict metrics access at the network or ingress layer.

## Upstream and license

This repository incorporates Dashy, Copyright (c) Alicia Sykes. The upstream MIT license is retained in [`LICENSE`](./LICENSE). Homelab-specific changes are maintained in this private repository.
