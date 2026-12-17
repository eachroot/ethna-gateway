<a name="ethna-gateway--ens-与-ipns-公共网关"></a>

# [![Ethna Gateway · Public ENS and IPNS gateway](readme-assets/header.svg)](https://ethna.me/?lang=en)

**English** · [简体中文](README.zh-CN.md) · **[Open the gateway](https://ethna.me/?lang=en)** · [Service status](https://status.eachroot.org/) · [Deployment](#deployment)

Open a `.eth` website or a native IPNS address in your browser. Enter the name and Ethna Gateway finds the content and serves it over HTTPS.

## Try a site

| What you have | What to share |
| --- | --- |
| An ENS name like `puremix.eth` | [puremix.ethna.me](https://puremix.ethna.me/) |
| The same ENS name, keeping the path | [ethna.me/ipns/puremix.eth/](https://ethna.me/ipns/puremix.eth/) |
| A nested ENS name | `https://ethna.me/ipns/kinpage.puremix.eth/` |
| A native IPNS name | [ethna.me/ipns/k51qzi5u…qi5g16w/](https://ethna.me/ipns/k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w/) |

The first two links both resolve ENS. Open the same post with each link and compare the subdomain and path in the address bar. For a native IPNS name, use `https://ethna.me/ipns/<name>/`.

> [!IMPORTANT]
> The public gateway returns HTTP 403 for site requests that Cloudflare classifies as `CN`. The [regional access rule](geo-worker.mjs) also applies to the example sites above.
>
> An `/ipfs/<CID>` result identifies content. The public [root domain route](ipns-route.mjs) serves sites under `/ipns/` only. A link like `https://ethna.me/ipfs/<CID>/` will not open the site.

## From a name to a web page

[EachRoot](https://github.com/eachroot) runs Ethna DNS to turn ENS website records into DNSLink records. Kubo queries `dns.ethna.me` and fetches IPFS or IPNS content. Nginx preserves the path and Cloudflare provides public HTTPS.

- **Subdomains** map `<name>.eth` to `<name>.ethna.me`. Use a dedicated subdomain if a site depends on origin storage or service workers.
- **Root domain paths** keep `ethna.me/ipns/…` in the address bar across articles, images and files, preserving paths and query parameters. Single-label ENS and native IPNS pages resolve relative assets against their subdomains. The gateway serves nested ENS names directly under the root path and rewrites local asset URLs. Browser sandboxing isolates these pages, so they cannot use same-origin storage or service workers.

<a name="通过-kinpin-提供固定版本"></a>

## Serve a verified copy with KinPin

The gateway can resolve public ENS names on its own. For a single-label name such as `puremix.eth`, you can also serve a verified copy from [KinPin](https://github.com/eachroot/kinpin). Readers keep using the same address, such as `puremix.ethna.me`.

After registering the site, open [your KinPin sites](https://kinpin.eachroot.com/console/sites), select the matching `.eth` site and open its settings. Under **Public gateway**, enable serving the verified copy and save the gateway settings.

Nginx checks with KinPin first. KinPin serves the verified snapshot only when the setting is on and the latest ENS content record still matches its source. Other traffic follows the usual Kubo path. Each site controls this option through the [KinPin API](https://github.com/eachroot/kinpin/blob/main/API.md#站点信息和公共网关).

<a name="自建-dnslink-解析"></a>

## Run a DNSLink resolver

The resolver at `https://dns.ethna.me/dns-query` uses eth.limo's [dweb-proxy-api](https://github.com/ethlimo/dweb-proxy-api/blob/main/local_gateway/docker-compose.yml) to read the ENS `contenthash` through Ethereum RPC. Redis caches results. The DNSLink TXT lifetime is 300 seconds. To change the default RPC endpoint from `ethereum.publicnode.com`, set `ETHNA_ETH_RPC_ENDPOINT` in the Compose environment.

Kubo sends binary DNS queries by POST. Inspect the JSON result with a GET request.

```sh
curl -fsS 'https://dns.ethna.me/dns-query?name=_dnslink.puremix.eth&type=TXT'
```

Nginx forwards `/dns-query` on `dns.ethna.me` to the resolver. The limit is 15 requests per second with a burst of 30. Neither the resolver nor Redis publishes a host port.

<a name="部署"></a>

## Deployment

For a new deployment, adapt the domains, certificates, external network and resolver addresses in the [Compose file](compose.yaml), [Kubo initialization script](configure-kubo.sh) and [Nginx example](ethna.me.conf). Start the resolver, verify DNSLink through Nginx, then start Kubo. Keep the writable RPC on container loopback. Kubo garbage-collects cached content, so long-term availability requires a node that pins the site and keeps the IPNS record valid.

<details>
<summary>Production domains, server configuration and recovery</summary>

<a name="公共访问与域名规划"></a>

### Public domains

[EachRoot services](https://eachroot.org/#domains) use `kinpin.eachroot.com` for KinPin management and direct IPFS access, `kintalk.eachroot.com` for comments and `kinlink.eachroot.com` for device traffic. The [main website](https://eachroot.org/) also receives redirects from `www.eachroot.org`, `eachroot.com` and `www.eachroot.com`. Ethna handles ENS and IPNS sites, DNSLink, hosted sites and snapshots.

Install the [retired host rules](02-retired-service-hosts.conf) alongside `ethna.me.conf` in Nginx's `conf.d`. Four retired hosts return HTTP 410. This prevents the wildcard gateway from serving third-party content on former sign-in, script and pairing domains. The `--pin.ethna.me` suffix remains available for hosted sites and snapshots.

### Server configuration

- Compose runs in `/home/ubuntu/app/ethna-gateway` on the existing Nginx network `my_net`. Kubo's writable RPC listens on container loopback.
- Install `ethna.me.conf` under `/home/ubuntu/app/nginx/conf.d/`. Keep the wildcard origin certificate under `nginx/ssl/`.
- Use proxied A records for `ethna.me` and `*.ethna.me` with Cloudflare Full (strict). The public routes are the root `/ipns/` path and single-level subdomains. Native IPNS subdomains use Kubo's normalized names.
- On first deployment run `docker compose up -d ens-resolver`, install the Nginx configuration and run `docker exec nginx nginx -t`. Reload gracefully after validation, check public DNSLink and start Kubo.

<a name="地区访问"></a>

### Access and recovery

The `ethna-geo-gateway` Worker runs on `ethna.me/*` and `*.ethna.me/*`. Restricted site requests receive a Chinese 403 page with connection details. Root requests and subdomain requests classified as `CN` bypass the Cloudflare CDN cache.

The Worker uses `ETHNA_ORIGIN_TOKEN` to authenticate requests to Nginx. Match the full header with `~^<secret>$ 1;` in `/home/ubuntu/app/nginx/ssl/ethna-origin-access.map` (mode `0600`). Rotate both copies together. Origin checks still apply when the Worker is offline.

To restore redirects from `/ipns/` to subdomains, roll back to the Worker version that issued redirects. To retire the route, remove the root records, Worker route and cache rules added for it. Restore the previous Kubo and Nginx configuration and confirm `puremix.ethna.me` still works.

Run these checks on the server.

```sh
cd /home/ubuntu/app/ethna-gateway
docker compose ps
docker compose exec -T kubo ipfs config --json DNS.Resolvers
docker compose exec -T kubo ipfs name resolve --recursive=false /ipns/puremix.eth
docker compose exec -T kubo ipfs name resolve /ipns/puremix.eth
curl -fsSI https://puremix.ethna.me/
curl -fsSI https://ethna.me/ipns/puremix.eth/
```

To restore third-party ENS resolution, set the `eth.` resolver in `configure-kubo.sh` to `https://dns.eth.limo/dns-query`, run `docker compose up -d --no-deps --force-recreate kubo` and check ENS resolution again.

To take the gateway offline, remove the root and wildcard gateway records, move `ethna.me.conf` outside the Nginx `*.conf` include, run `docker exec nginx nginx -t` and reload gracefully if it succeeds. Run `docker compose stop` in the project directory to preserve the node data.

</details>

<a name="首页"></a>

## Homepage

The gateway Worker serves [ethna.me](https://ethna.me/). The page follows the browser language and includes an English and Chinese switch. Try the Puremix example or type a name. Single-label ENS names open a subdomain. Nested ENS names, native IPNS names and `/ipns/` inputs open a root path. The form uses an HTTP redirect and works with JavaScript disabled.

<a name="worker-发布"></a>

### Worker release

Run `node --test homepage/home.test.mjs` to check language selection, URL conversion and asset routing. The [content update API](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/subresources/content/methods/update/) updates the Worker modules while preserving the live bindings and routes.

Check that [Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/) tracks [eachroot/ethna-gateway](https://github.com/eachroot/ethna-gateway) on `main`. Check the build log for the pushed commit. The tests must pass before `node scripts/deploy-worker.mjs` runs. Supply `CLOUDFLARE_ACCOUNT_ID` to the deploy command. Workers Builds supplies its build token. Preview the upload manifest with `node scripts/deploy-worker.mjs --dry-run`.

| File | Upload type |
| --- | --- |
| `geo-worker.mjs`, `ipns-route.mjs`, `homepage/theme.mjs`, `homepage/home.mjs`, `homepage/error-page.mjs`, `homepage/seo.mjs` | `application/javascript+module` |
| `homepage/home.css`, `homepage/home.js`, `homepage/brand/logo.svg` | `text/plain` |
| `homepage/bricolage.woff2`, `homepage/brand/favicon.png`, `homepage/brand/favicon.ico`, `homepage/brand/apple-touch-icon.png`, `homepage/brand/social.png` | `application/octet-stream` |

<a name="品牌与搜索"></a>

### Branding and search

The wordmark uses outlined Bricolage Grotesque. The homepage and error pages share an icon. The social image is a 1200 × 630 PNG. [Brand files](homepage/brand/) · [Font license](homepage/OFL-Bricolage-Grotesque.txt)

The root page and its `/?lang=en` and `/?lang=zh` variants have canonical links, language tags and sharing metadata. `/robots.txt` points to `/sitemap.xml`, which lists all three URLs. The root `/ipns/` mirror sends `X-Robots-Tag: noindex`. Publishers serve their own search metadata on their subdomains.
