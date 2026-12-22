# 用 Cloudflare 和 Kubo 搭建 ENS 公共网关

KinPage（邻页）可以把站点发布到 IPFS，再用 IPNS 指向当前版本。部署公共网关以后，读者就能用普通浏览器打开 `https://puremix.ethna.me/`，访问 `puremix.eth` 指向的网页和图片。新增符合格式的 ENS 站点时，同一条通配 DNS 记录就能接住请求。

本文以 Ethna Gateway（`ethna.me`）为例。照着配置自己的网关时，把示例中的域名、证书文件名和 ENS 测试站点换成自己的。第 5 节完成基础网关，第 6 节配置地区访问规则，第 7 节接入自建 DNSLink 解析。

## 1. 一次访问经过哪些服务

```mermaid
flowchart LR
    B["浏览器<br/>puremix.ethna.me"] -->|"HTTPS"| C["Cloudflare<br/>通配 DNS 与边缘代理"]
    C -->|"HTTPS，验证源站证书"| N["Nginx<br/>把上游 Host 改为 puremix.eth"]
    N -->|"站内路径保持原样"| K["服务器上的 Kubo"]
    K -->|"查询 _dnslink.puremix.eth 的 TXT"| E["DNSLink 解析器<br/>返回 IPNS 名称或 IPFS CID"]
    E -->|"读取 ENS 的 contenthash"| R["以太坊 RPC"]
    K -->|"解析 IPNS，按当前 CID 取内容"| I["IPFS 网络<br/>网页、图片和其他文件"]
```

Cloudflare 负责解析对外使用的域名，并处理 HTTPS 请求。Nginx 从 `puremix.ethna.me` 取出 `puremix`，把请求的上游主机名改成 `puremix.eth`。例如浏览器打开 `/archive.html`，传给 Kubo 的路径仍是 `/archive.html`。

Kubo 通过 DNSLink 解析器查询 ENS 网站记录。如果记录指向 IPNS，Kubo 会先解析出当前版本的 CID，再取所需的内容块。如果记录直接指向 IPFS，Kubo 就按记录给出的 CID 取内容。 [ENS 网站记录](https://support.ens.domains/en/articles/17452873-add-a-decentralised-website-to-your-name) · [Kubo 的 ENS DNSLink 配置](https://eth-limo.gitbook.io/documentation/intermediate/using-eth.limo-with-ipfs-kubo)

第 3 节用 `dns.eth.limo` 跑通基础网关。`ethna.me` 的线上部署使用自建的 `dns.ethna.me`，配置步骤见第 7 节。

## 2. 准备域名与服务器

- 一个用作网关的常规域名，例如 `ethna.me`。在 Cloudflare 添加这个域名，按控制台提供的值更新注册商的名称服务器，等区域状态变为 **Active**。迁移前有 DNSSEC 的域名需要按迁移流程处理旧 DS，并在新区域激活后配置 Cloudflare 提供的 DS。 [Cloudflare 名称服务器迁移](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/)
- 一个已设置 **Content Hash** 的 ENS 名称，用来验证网关。例如把 `puremix.eth` 指向邻页发布的 `ipns://k51…`。这个字段也支持 `ipfs://<CID>`。 [ENS 网站记录设置](https://support.ens.domains/en/articles/17452873-add-a-decentralised-website-to-your-name)
- 一台 Linux 服务器，装有 Docker Compose、OpenSSL、curl 和 dig。示例假定已有名为 `nginx` 的 Docker 容器，宿主机的 80 和 443 已映射给它，站点配置和证书目录分别挂到容器里的 `/etc/nginx/conf.d` 和 `/etc/nginx/ssl`。

在服务器上查看已有的端口、挂载和网络。

```bash
docker port nginx
docker inspect nginx --format '{{range .Mounts}}{{println .Source .Destination}}{{end}}'
docker inspect nginx --format '{{json .NetworkSettings.Networks}}'
dig +short NS ethna.me
```

下文用 `my_net` 作为 Nginx 和 Kubo 共用的 Docker 自定义网络。已有网络可以沿用，只需让 Compose 里的 `name` 与它相同。需要新建时，执行 `docker network create my_net`，再用 `docker network connect my_net nginx` 将现有容器加入网络。如果 Nginx 由 Compose 管理，也把网络写进它的 Compose 配置，使重建容器后仍能找到 Kubo。 [Docker 自定义网络](https://docs.docker.com/engine/network/)

## 3. 启动 Kubo

在服务器上的工作目录创建 `compose.yaml`。示例沿用这套部署的 Kubo 镜像，版本固定为 v0.43.2，并把数据保存在 Docker 卷中。

```yaml
name: ethna-gateway

services:
  kubo:
    # Kubo v0.43.2
    image: ipfs/kubo@sha256:31b965f24ee47e3cb3832a5e3973f5102dd643932a9621a8c2fd7dbe5a0a799b
    command: ["daemon", "--enable-gc"]
    restart: unless-stopped
    environment:
      IPFS_PROFILE: server
    volumes:
      - kubo-data:/data/ipfs
      - ./configure-kubo.sh:/container-init.d/10-ethna-gateway.sh:ro
    read_only: true
    tmpfs:
      - /tmp:size=32m,noexec,nosuid
    cap_drop: [ALL]
    cap_add: [CHOWN, DAC_OVERRIDE, SETGID, SETUID]
    security_opt:
      - no-new-privileges:true
    mem_limit: 2g
    healthcheck:
      test: ["CMD", "ipfs", "diag", "healthy"]
      interval: 30s
      timeout: 10s
      start_period: 25s
      retries: 3
    logging:
      driver: json-file
      options:
        max-size: "10m"
        max-file: "3"
    networks:
      nginx:
        aliases:
          - ethna-kubo

networks:
  nginx:
    name: my_net
    external: true

volumes:
  kubo-data:
```

在同一目录保存 `configure-kubo.sh`。

```sh
#!/bin/sh
set -eu

ipfs config Addresses.API /ip4/127.0.0.1/tcp/5001
ipfs config Addresses.Gateway /ip4/0.0.0.0/tcp/8080
ipfs config --json DNS.Resolvers '{"eth.":"https://dns.eth.limo/dns-query"}'

ipfs config --json Gateway.NoDNSLink true
ipfs config --json Gateway.PublicGateways '{"*.eth":{"Paths":[],"UseSubdomains":false,"NoDNSLink":false}}'
ipfs config --json Gateway.ExposeRoutingAPI false
ipfs config --json Gateway.DisableHTMLErrors true
ipfs config Gateway.RetrievalTimeout 55s
ipfs config Gateway.MaxRequestDuration 3m
ipfs config --json Gateway.MaxConcurrentRequests 40
ipfs config Ipns.MaxCacheTTL 5m

ipfs config Datastore.StorageMax 8GB
ipfs config --json Datastore.StorageGCWatermark 80
ipfs config Datastore.GCPeriod 15m
```

这里的 `8080` 供 Nginx 在 Docker 网络内读取站点。可写 RPC `5001` 只监听 Kubo 容器自身的回环地址。`*.eth` 的 DNSLink 路由让每个站点主机名只对应自己的记录。 [Kubo 网关配置](https://github.com/ipfs/kubo/blob/v0.43.2/docs/gateway.md) · [Kubo 配置参考](https://github.com/ipfs/kubo/blob/v0.43.2/docs/config.md#gateway)

启动后，先在服务器上确认 ENS 记录能解析到站点 CID。

```bash
docker compose config --quiet
docker compose up -d --wait --wait-timeout 90
docker compose ps
docker compose exec -T kubo ipfs name resolve /ipns/puremix.eth
```

预期容器显示 `healthy`，最后一条命令返回形如 `/ipfs/<当前站点 CID>` 的路径。这里拿到的是网站目录的根 CID。

## 4. 配置 Nginx 和源站证书

先用第 2 节的挂载信息确定宿主机目录。下文用 `/srv/nginx` 举例。证书目录已经存在时可直接使用。生成签名请求和私钥，已有同名私钥时保留原文件。

```bash
NGINX_DIR=/srv/nginx
mkdir -p "$NGINX_DIR/ssl"
(
    umask 077
    test ! -e "$NGINX_DIR/ssl/ethna.me.key" || exit 1
    openssl req -new -newkey rsa:2048 -nodes \
      -keyout "$NGINX_DIR/ssl/ethna.me.key" \
      -out "$NGINX_DIR/ssl/ethna.me.csr" \
      -subj '/CN=ethna.me' \
      -addext 'subjectAltName=DNS:ethna.me,DNS:*.ethna.me'
)
```

在 Cloudflare 的 **SSL/TLS → Origin Server → Create Certificate** 选择使用自己的 CSR，提交 `ethna.me.csr`。确认证书覆盖 `ethna.me` 和 `*.ethna.me`，把签发的 PEM 保存到 `$NGINX_DIR/ssl/ethna.me.pem`。私钥留在服务器上，权限设为 `0600`。 [Cloudflare Origin CA 配置](https://developers.cloudflare.com/ssl/origin-configuration/origin-ca/)

保存下面的 Nginx 配置为宿主机上的 `$NGINX_DIR/conf.d/ethna.me.conf`。替换示例域名时，`server_name` 正则中的点继续写作 `\.`。

```nginx
limit_conn_zone $server_name zone=ethna_connections:1m;
limit_req_zone $server_name zone=ethna_requests:1m rate=35r/s;

server {
    listen 80;
    server_name "~^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.ethna\.me$";
    return 308 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name "~^(?<ethna_label>[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)\.ethna\.me$";
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_certificate /etc/nginx/ssl/ethna.me.pem;
    ssl_certificate_key /etc/nginx/ssl/ethna.me.key;

    add_header Strict-Transport-Security "max-age=31536000" always;
    add_header X-Content-Type-Options nosniff always;
    add_header Origin-Agent-Cluster "?1" always;

    location / {
        if ($request_method !~ ^(GET|HEAD)$) { return 405; }
        client_max_body_size 8k;
        limit_conn ethna_connections 48;
        limit_conn_status 429;
        limit_req zone=ethna_requests burst=70 nodelay;
        limit_req_status 429;

        resolver 127.0.0.11 valid=30s ipv6=off;
        set $ethna_kubo ethna-kubo:8080;
        proxy_pass http://$ethna_kubo;
        proxy_http_version 1.1;
        proxy_connect_timeout 5s;
        proxy_read_timeout 65s;
        proxy_buffering off;
        proxy_pass_request_body off;
        proxy_set_header Content-Length "";
        proxy_set_header Connection "";
        proxy_set_header Host $ethna_label.eth;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header X-Forwarded-Host "";
        proxy_set_header Forwarded "";
        proxy_set_header X-Forwarded-For "";
        proxy_set_header X-Real-IP "";
        proxy_set_header CF-Connecting-IP "";
        proxy_set_header X-Ethna-Origin-Token "";
        proxy_set_header X-Ipfs-Gateway-Prefix "";
        proxy_set_header Authorization "";
        proxy_set_header Cookie "";
        proxy_hide_header Set-Cookie;
        proxy_hide_header X-Powered-By;
        proxy_redirect http://$ethna_label.eth/ /;
        proxy_redirect https://$ethna_label.eth/ /;
    }
}
```

`127.0.0.11` 是 Docker 自定义网络内的 DNS 地址，用来查找 `ethna-kubo`。正则只匹配形如 `puremix.ethna.me` 的一级子域，Nginx 用匹配出的名称构造上游 `Host`。每个 ENS 站点有独立的浏览器源。部署公共网关时，使用独立域名承载第三方站点，避免和登录服务共用父域 Cookie。 [Docker 内置 DNS](https://docs.docker.com/engine/network/#dns-services) · [IPFS 网关与浏览器源隔离](https://docs.ipfs.tech/how-to/gateway-best-practices/)

配置检查通过后平滑加载。

```bash
docker exec nginx nginx -t &&
docker exec nginx nginx -s reload
```

## 5. 发布通配 DNS 并验证

确认源站已经加载证书后，把 Cloudflare 的 SSL/TLS 加密模式设为 **Full (strict)**。浏览器使用 Cloudflare 的边缘证书，Cloudflare 连接 Nginx 时则验证 Origin CA 证书。 [Full (strict)](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/)

在 Cloudflare 的 DNS 记录里添加一条 A 记录。

| 字段 | 填写内容 |
| --- | --- |
| 类型 | `A` |
| 名称 | `*` |
| IPv4 地址 | 你的源站公网 IPv4 |
| 代理状态 | **已代理**，橙色云 |
| TTL | 自动 |

等 Cloudflare 的边缘证书显示已激活。使用 Full Setup 的 Universal SSL 时，证书覆盖 `puremix.ethna.me` 这样的一级子域名。 [通配 DNS 记录](https://developers.cloudflare.com/dns/manage-dns-records/reference/wildcard-dns-records/) · [Universal SSL 覆盖范围](https://developers.cloudflare.com/ssl/edge-certificates/universal-ssl/limitations/)

从公网检查首页和一张站内图片。若已启用第 6 节，从应当放行的地区做这个测试。

```bash
dig +short A puremix.ethna.me
curl -fsSI https://puremix.ethna.me/
curl -fsSI https://puremix.ethna.me/avatar.png
```

首页预期为 `200` 且 `Content-Type` 为 HTML，图片预期为 `200` 且类型为图片。把首页响应的 `X-Ipfs-Roots` 与第 3 节解析出的根 CID 对照。换一个已发布到 IPFS 的 ENS 站，也可以验证通配路由，例如 `vitalik.ethna.me` 对应 `vitalik.eth`。

## 6. 按地区返回中文 403

`ethna.me` 还部署了一个 Cloudflare Worker。它在边缘节点拦截判定为来自中国大陆的请求，返回 HTTP `403` 状态码。页面可以显示本次访问的 IP、地区和请求编号，方便访客向站点管理员反馈。境外请求通过 Worker 转发到原来的 Nginx。 [Worker 路由](https://developers.cloudflare.com/workers/configuration/routing/routes/) · [Worker 请求的地区信息](https://developers.cloudflare.com/workers/runtime-apis/request/#incomingrequestcfproperties)

创建一个 Worker，保存以下示例代码。页面正文可以替换成自己的 HTML。

```js
export default {
    async fetch(request, env) {
        const { hostname } = new URL(request.url);
        if (!hostname.endsWith(".ethna.me")) {
            return new Response(null, { status: 404 });
        }

        if (request.cf?.country === "CN") {
            const page = '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>403</title><h1>当前网络无法访问此站点</h1><p>系统判断你当前使用的 IP 地址位于中国大陆。此网关暂未对该地区开放。</p></html>';
            return new Response(request.method === "HEAD" ? null : page, {
                status: 403,
                headers: {
                    "Content-Type": "text/html; charset=utf-8",
                    "Cache-Control": "private, no-store",
                },
            });
        }

        if (!env.ETHNA_ORIGIN_TOKEN) {
            return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
        }

        const headers = new Headers(request.headers);
        headers.set("X-Ethna-Origin-Token", env.ETHNA_ORIGIN_TOKEN);
        return fetch(new Request(request, { headers, redirect: "manual" }));
    },
};
```

按下面的顺序启用，先确认正常流量能经 Worker 访问，再启用源站验证。

1. 在服务器上生成 32 字节随机密钥，写入 Nginx 的匹配文件。下面的命令会保留已有同名文件。

   ```bash
   (
       umask 077
       set -C
       token=$(openssl rand -hex 32) &&
       printf '~^%s$ 1;\n' "$token" > "$NGINX_DIR/ssl/ethna-origin-access.map"
   )
   ```

2. 在 Worker 的 **Settings → Variables and Secrets** 添加名为 `ETHNA_ORIGIN_TOKEN` 的 **Secret**。值填写匹配文件中 `~^` 与 `$` 之间的那串十六进制字符。再将 Worker 绑定到 `*.ethna.me/*`。从境外确认首页返回 `200`。 [Worker 密钥配置](https://developers.cloudflare.com/workers/configuration/secrets/)
3. 在 Cloudflare 创建一条缓存规则，匹配下面的表达式，动作选择 **Bypass cache**。匹配请求会绕过边缘缓存，Worker 的 `403` 响应本身也带有 `no-store`。 [Cloudflare 缓存规则设置](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/#cache-eligibility)

   ```text
   ip.src.country eq "CN" and ends_with(http.host, ".ethna.me")
   ```

4. 备份 Nginx 站点配置，在两个 `server` 块外添加下面的 `map`。然后把 `if ($ethna_origin_allowed = 0) { return 403; }` 放进 HTTPS 的 `server` 块。检查配置通过后再平滑重载。

   ```nginx
   map $http_x_ethna_origin_token $ethna_origin_allowed {
       default 0;
       include /etc/nginx/ssl/ethna-origin-access.map;
   }
   ```

最后用中国大陆和境外两个网络分别验证。同一个站点首页和图片，大陆请求应返回中文 `403`，境外请求应返回 `200`。在源站本机测试 Nginx 直连时，使用 Origin CA 根证书验证 TLS，预期 HTTP 为 `403`。

```bash
curl -fsSLo cloudflare-origin-rsa.pem https://developers.cloudflare.com/ssl/static/origin_ca_rsa_root.pem
curl -sSI --resolve puremix.ethna.me:443:127.0.0.1 \
  --cacert cloudflare-origin-rsa.pem https://puremix.ethna.me/
```

遇到回源异常需要回滚时，先恢复备份的 Nginx 配置，检查并重载。确认正常访问后，再解绑 Worker 和移除对应的缓存规则。

## 7. 接入自建 DNSLink 解析

### 一次查询如何得到网站地址

访问 `puremix.ethna.me` 时，Kubo 向 `https://dns.ethna.me/dns-query` 发出 `_dnslink.puremix.eth` 的 TXT 查询。解析服务通过以太坊 RPC 读取 `puremix.eth` 的 `contenthash`，把它转换成 `dnslink=/ipns/k51…`。如果 ENS 直接指向 IPFS，解析服务就返回 `dnslink=/ipfs/<CID>`。Kubo 拿到地址后自行获取文章和图片。直接访问原生 `ethna.me/ipns/k51…/` 时，Kubo 从 IPNS 解析开始。 [DNSLink 记录格式](https://docs.ipfs.tech/concepts/dnslink/) · [ENS Contenthash 规范](https://docs.ens.domains/ensip/7/)

线上用 `ens-resolver` 容器运行 eth.limo 开源的解析器，默认通过 PublicNode 查询以太坊主网。`ens-cache` 容器运行 Redis，缓存解析结果，返回的 DNSLink TTL 为 300 秒。可用 Compose 的 `ETHNA_ETH_RPC_ENDPOINT` 环境变量指定其他以太坊 RPC。 [解析器的上游配置](https://github.com/ethlimo/dweb-proxy-api/blob/main/local_gateway/docker-compose.yml)

### 部署与切换

下面使用 `ethna.me` 的线上部署文件。先完成第 4 至 6 节的 HTTPS、通配 DNS、Worker 和回源密钥配置。将以下三个文件放入服务器项目目录。命令使用 `ethna.me` 的实际路径，部署到其他服务器时按 Nginx 的挂载路径修改。 [Compose 配置](./compose.yaml) · [Nginx 配置](./ethna.me.conf) · [Kubo 启动脚本](./configure-kubo.sh)

1. 先启动解析器及其缓存服务。

   ```bash
   cd /home/ubuntu/app/ethna-gateway
   docker compose config --quiet &&
   docker compose up -d ens-resolver
   docker compose ps ens-resolver ens-cache
   ```

2. 备份并加载项目的 Nginx 配置。该配置把 `dns.ethna.me` 的 `/dns-query` 转发到 Docker 网络里的 `ethna-ens-resolver:11000`。Cloudflare 的一条通配 DNS 记录也覆盖这个子域。

   ```bash
   nginx_config=/home/ubuntu/app/nginx/conf.d/ethna.me.conf
   backup="$PWD/ethna.me.conf.before-dnslink.$(date +%Y%m%d%H%M%S)"
   cp -p "$nginx_config" "$backup" &&
   install -m 0644 ethna.me.conf "$nginx_config" &&
   docker exec nginx nginx -t &&
   docker exec nginx nginx -s reload
   ```

   如果配置检查报错，用 `$backup` 恢复原文件，再检查并重载 Nginx。

3. 从网关放行的网络检查新接口。下方的 GET 返回 JSON，Kubo 使用二进制 DNS POST。

   ```bash
   curl -fsS 'https://dns.ethna.me/dns-query?name=_dnslink.puremix.eth&type=TXT'
   ```

   预期 `Answer` 中的 `type` 为 `16`（TXT），`data` 以 `dnslink=/ipns/` 开头，`ttl` 为 `300`。

4. 确认启动脚本将 `DNS.Resolvers` 中的 `eth.` 指向 `https://dns.ethna.me/dns-query`。检查新接口成功后，重建 Kubo 容器来应用设置。

   ```bash
   docker compose up -d --no-deps --force-recreate --wait --wait-timeout 90 kubo
   docker compose exec -T kubo ipfs config --json DNS.Resolvers
   docker compose exec -T kubo ipfs name resolve --recursive=false /ipns/puremix.eth
   curl -fsSI https://puremix.ethna.me/
   ```

   预期 `.eth` 的解析端点是 `dns.ethna.me`，名称查询返回 `/ipns/k51…`，首页返回 HTTP `200`。

### 回退解析器

需要恢复到 `dns.eth.limo` 时，把 `configure-kubo.sh` 中 `eth.` 对应的地址改回 `https://dns.eth.limo/dns-query`，运行第 4 步的重建与验证命令。确认 `DNS.Resolvers` 显示 `dns.eth.limo`，ENS 名称和首页都正常。若也需要撤回 Nginx 的自建路由，再恢复第 2 步备份的配置，检查通过后平滑重载。

## 8. 排查故障与发布新版本

| 现象 | 先检查什么 |
| --- | --- |
| DNS 返回 `SERVFAIL` | 注册商的名称服务器是否已切到 Cloudflare，旧 DS 是否仍与当前 DNSKEY 冲突 |
| Cloudflare 返回 `526` | 源站证书是否已被 Nginx 加载，是否过期，是否覆盖当前一级子域名 |
| Nginx 返回 `502` | Nginx 与 Kubo 是否在同一 Docker 网络，能否找到 `ethna-kubo:8080` |
| `dns.ethna.me/dns-query` 返回 `502` | `ens-resolver` 是否运行，Nginx 能否在 `my_net` 中找到 `ethna-ens-resolver:11000` |
| DNSLink 查询超时 | 先查 `ens-resolver` 的日志和以太坊 RPC，再用 `ipfs name resolve --recursive=false` 对照 DNSLink 的结果 |
| 返回 `404` | ENS 是否设置了可解析的 Content Hash，文件路径是否存在 |
| 访问超时或返回 `504` | 先用 `ipfs name resolve` 检查 IPNS，再检查 IPFS 网络是否有节点提供所需内容 |
| 境外访问意外返回 `403` | Worker 通配路由是否生效，Worker Secret 和 Nginx 匹配文件中的密钥是否一致 |

以后发布新文章时，邻页更新同一个 IPNS 所指向的 CID，读者可以继续用原来的 HTTPS 地址。读者多久能看到新版，取决于 IPNS 记录的传播速度和缓存更新时间。 [IPNS 更新机制](https://docs.ipfs.tech/concepts/ipns/)

Kubo 收到请求时先读本地已有的内容块，缺什么就取什么。示例每隔 15 分钟检查缓存用量，达到约 6.4 GB 的清理水位后回收可清理的内容块。要让发布电脑关机后仍可长期访问，需要在线节点固定站点根 CID，同时保持 IPNS 记录有效。 [IPFS 固定与持久化](https://docs.ipfs.tech/concepts/persistence/) · [Kubo 缓存回收配置](https://github.com/ipfs/kubo/blob/v0.43.2/docs/config.md#datastore)
