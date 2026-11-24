# homelab-homepage

A private homelab landing page based on [Dashy](https://github.com/Lissy93/dashy), with a custom service catalog and operational telemetry.

## Scope

- Central links to homelab services and the custom `homelab-*` apps.
- K3s cluster status links and health indicators.
- Pi-hole and server monitoring widgets.
- Prometheus metrics at `/metrics` and structured JSON server logs.

## Development

This project uses Node.js 24 and Yarn 1. Install dependencies with `corepack yarn install`, then run:

```sh
corepack yarn dev
corepack yarn test
corepack yarn build
```

Configure service URLs and integration credentials in the local `user-data/conf.yml` and environment. Do not commit credentials.

## Upstream and license

This repository incorporates Dashy, Copyright (c) Alicia Sykes. The upstream MIT license is retained in [`LICENSE`](./LICENSE). Homelab-specific changes are maintained in this private repository.
