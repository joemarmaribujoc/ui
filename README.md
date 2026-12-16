# ui

Portfolio variant served at **https://www.joemarmaribujoc.com/ui/**.

The site files live at the repo root. `worker.js` strips the `/ui` prefix and
serves the files through Cloudflare Workers Static Assets, so the apex site
(`design` Worker) is untouched.

## Deploy

```sh
npx wrangler deploy
```

`wrangler.toml` targets the `ui-site` Worker with routes for
`joemarmaribujoc.com/ui*` and `www.joemarmaribujoc.com/ui*`.
