# homelab-homepage

A private homelab landing page based on [Dashy](https://github.com/Lissy93/dashy), with a custom service catalog and operational telemetry.

## Scope

- Central links to homelab services and the custom `homelab-*` apps.
- K3s cluster status links and health indicators.
- Pi-hole and server monitoring widgets.
- Prometheus metrics at `/metrics` and structured JSON server logs.

## Configuration

- Service URLs use `home.arpa` placeholders. Update `user-data/conf.yml` to match your local DNS and ingress routes.
- The K3s links provide availability indicators for the cluster dashboard and Prometheus.
- The Pi-hole v6 widget requires an application password. Replace the placeholder locally and do not commit the real value. Dashy serves its configuration to browsers, so only use this widget on a trusted, authenticated home network.
- The server widgets expect Glances in web-server mode at `http://server.home.arpa:61208`.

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
