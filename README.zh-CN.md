# [![Ethna Gateway · ENS 与 IPNS 公共网关](readme-assets/header.svg)](https://ethna.me/?lang=zh)

[English](README.md) · **简体中文** · **[打开网关](https://ethna.me/?lang=zh)** · [查看服务状态](https://status.eachroot.org/zh/) · [自建网关](#部署)

在浏览器里打开一个 `.eth` 网站或原生 IPNS 地址。输入名称，Ethna Gateway 会找到对应内容，通过 HTTPS 打开网页。

## 试着打开一个站点

| 你手里的名称 | 可以分享的网址 |
| --- | --- |
| ENS 名称 `puremix.eth` | [puremix.ethna.me](https://puremix.ethna.me/) |
| 同一个 ENS 名称，保留路径 | [ethna.me/ipns/puremix.eth/](https://ethna.me/ipns/puremix.eth/) |
| 多级 ENS 名称 | `https://ethna.me/ipns/kinpage.puremix.eth/` |
| 原生 IPNS 名称 | [ethna.me/ipns/k51qzi5u…qi5g16w/](https://ethna.me/ipns/k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w/) |

表中前两个网址都需要解析 ENS 名称。试试打开同一篇文章，比较地址栏中的子域和路径。原生 IPNS 名称可以直接填入 `https://ethna.me/ipns/<名称>/`。

> [!IMPORTANT]
> 公共网关对 Cloudflare 归类为 `CN` 的站点访问请求返回 HTTP 403。[地区访问规则](geo-worker.mjs)也适用于上面的站点示例。
>
> 解析结果中的 `/ipfs/<CID>` 是内容路径。公网根域[只提供 `/ipns/` 站点入口](ipns-route.mjs)，请勿把 `https://ethna.me/ipfs/<CID>/` 发给读者。

## 从名称到网页

[EachRoot 森邻](https://github.com/eachroot)的 Ethna DNS 把 ENS 网站记录转换为 DNSLink 记录。Kubo 通过 `dns.ethna.me` 查询记录并获取 IPFS 或 IPNS 内容。Nginx 保留站内路径，Cloudflare 提供公网 HTTPS。

- **子域**。单级名称 `<name>.eth` 对应 `<name>.ethna.me`。需要同源存储或 Service Worker 的站点应使用自己的子域。
- **根域路径**。打开文章、图片和文件时，地址栏保留 `ethna.me/ipns/…`，文件路径和查询参数也会传给站点。对于单级 ENS 和原生 IPNS 页面，浏览器会以对应子域为基准解析资源的相对路径。对于多级 ENS 页面，网关直接通过根域路径返回页面，并重写站内资源地址。根域下的网页通过浏览器沙盒隔离，无法使用同源存储或 Service Worker。

## 通过 KinPin 提供固定版本

公共网关可以独立解析公开的 ENS 记录。对于 `puremix.eth` 这样的单级域名，也可以用 KinPin（邻存）提供已核验的站点副本。读者仍然使用原来的网址，例如 `puremix.ethna.me`。

登记站点后，打开 [KinPin 站点列表](https://kinpin.eachroot.com/console/sites)，选择对应的 `.eth` 站点并进入站点设置。在「公共网关」下启用「通过公共网关提供已核验版本」，再点击「保存网关设置」。

Nginx 会先向 KinPin 查询对应 `.eth` 站点。设置已开启，且最新的 ENS 内容记录仍指向快照来源时，KinPin 返回核验过的版本。其他请求沿用原有的 Kubo 解析流程。网关统一配置这个入口，各站点可自行决定是否启用。[KinPin API](https://github.com/eachroot/kinpin/blob/main/API.md#站点信息和公共网关)

## 自建 DNSLink 解析

`https://dns.ethna.me/dns-query` 使用 eth.limo 开源的 `dweb-proxy-api`，通过以太坊 RPC 读取 ENS 的 `contenthash`。解析器用 Redis 缓存结果，DNSLink TXT 的有效期为 300 秒。默认 RPC 是 `ethereum.publicnode.com`，可以通过 Compose 环境变量 `ETHNA_ETH_RPC_ENDPOINT` 指定其他地址。 [开源解析器配置](https://github.com/ethlimo/dweb-proxy-api/blob/main/local_gateway/docker-compose.yml)

Kubo 通过 `POST` 发送二进制格式的 DNS 查询报文。浏览器或 `curl` 可通过 `GET` 查看 JSON 结果。

```bash
curl -fsS 'https://dns.ethna.me/dns-query?name=_dnslink.puremix.eth&type=TXT'
```

Nginx 将 `dns.ethna.me` 的 `/dns-query` 转给解析器，稳态上限为每秒 15 个请求，突发额度为 30。解析器和 Redis 都没有映射宿主机端口。

## 部署

自建前先对照 [Compose 配置](compose.yaml)、[Kubo 初始化脚本](configure-kubo.sh) 和 [Nginx 示例](ethna.me.conf)，替换域名、证书路径、外部网络和 DNS 解析地址。先启动解析器，经过 Nginx 验证 DNSLink，再启动 Kubo。确保只有容器内部能访问可写 RPC 接口。Kubo 会回收缓存，要让站点持续在线，还需在持续在线的节点上固定内容，并确保 IPNS 记录持续有效。

<details>
<summary>官方部署配置、域名与恢复步骤</summary>

### 公共访问与域名规划

[EachRoot 官方服务](https://eachroot.org/zh/#domains)使用各产品的 `.com` 域名。KinPin 管理和 IPFS 直连使用 `kinpin.eachroot.com`，KinTalk 评论中继使用 `kintalk.eachroot.com`，KinLink 设备中继使用 `kinlink.eachroot.com`。`ethna.me` 负责 ENS 和 IPNS 网关、DNSLink、托管站点和快照。

部署官方通配网关时，将 [停用域名配置](02-retired-service-hosts.conf) 与 `ethna.me.conf` 一同安装到 Nginx 的 `conf.d`。四个已停用的官方主机直接返回 HTTP 410，防止通配网关通过原先用于登录、加载脚本或设备配对的域名提供第三方内容。托管站点和快照使用的 `--pin.ethna.me` 后缀不受影响。

[EachRoot 官网](https://eachroot.org/) 已上线，`www.eachroot.org`、`eachroot.com` 和 `www.eachroot.com` 跳转到主站。业务子域独立提供服务。

### 服务器配置

- 服务器项目目录为 `/home/ubuntu/app/ethna-gateway`。Docker Compose 使用现有 Nginx 所在的 `my_net`，Kubo 的可写 RPC 仅监听容器的回环地址。
- `ethna.me.conf` 安装在 `/home/ubuntu/app/nginx/conf.d/`。通配源站证书保存在现有的 `nginx/ssl/` 目录。
- Cloudflare 使用开启代理的 `ethna.me` 和 `*.ethna.me` A 记录以及 Full (strict) 模式。站点可通过根域的 `/ipns/` 路径或单级子域访问。原生 IPNS 地址中的子域名由 Kubo 规范化后的 IPNS 名称构成。
- 首次部署时先运行 `docker compose up -d ens-resolver`，再安装 Nginx 配置并执行 `docker exec nginx nginx -t`。平滑重载后验证公网 DNSLink，再启动 Kubo。

### 地区访问

- Cloudflare Worker `ethna-geo-gateway` 绑定 `ethna.me/*` 与 `*.ethna.me/*`，对 Cloudflare 归类为 `CN` 的请求返回 HTTP 403，并在中文错误页上显示连接信息。
- Worker 使用 `ETHNA_ORIGIN_TOKEN` 验证回源请求。Nginx 在 `/home/ubuntu/app/nginx/ssl/ethna-origin-access.map` 中用 `~^<密钥>$ 1;` 匹配整个请求头。该文件权限为 `0600`，修改密钥时应同步更新两处。
- 发往根域的所有请求，以及 Cloudflare 归类为 `CN` 的子域访问请求会绕过 Cloudflare CDN 缓存。Worker 若未运行，访问仍需通过 Nginx 的回源验证。
- 如需让 `/ipns/` 入口重新跳转到站点子域，将 Worker 切回此前使用跳转的版本。若要彻底下线 `/ipns/` 入口，移除为根域新增的 DNS 记录、Worker 路由和缓存规则，再恢复启用该入口前的 Kubo 和 Nginx 配置。验证 `puremix.ethna.me` 仍可访问。

在服务器上可用以下命令检查服务。

```bash
cd /home/ubuntu/app/ethna-gateway
docker compose ps
docker compose exec -T kubo ipfs config --json DNS.Resolvers
docker compose exec -T kubo ipfs name resolve --recursive=false /ipns/puremix.eth
docker compose exec -T kubo ipfs name resolve /ipns/puremix.eth
curl -fsSI https://puremix.ethna.me/
curl -fsSI https://ethna.me/ipns/puremix.eth/
```

如需恢复第三方 ENS 解析，把 `configure-kubo.sh` 中 `eth.` 的地址改回 `https://dns.eth.limo/dns-query`，运行 `docker compose up -d --no-deps --force-recreate kubo`，然后再次检查 ENS 名称解析。

如需下线，移除 Cloudflare 的根域和通配网关记录，将 `ethna.me.conf` 移出 Nginx 的 `*.conf` 加载范围，运行 `docker exec nginx nginx -t` 并在检查成功后平滑重载。最后在项目目录运行 `docker compose stop`，可保留节点数据。

</details>

## 首页

[ethna.me 首页](https://ethna.me/)由现有网关 Worker 提供。页面按浏览器语言选择中文或英文，也能手动切换。首屏以 Puremix 演示从 ENS 名称到网关地址的转换，下方提供两种可直接访问示例站点的方式。输入单级 `.eth` 名称会打开对应站点子域，输入多级 `.eth` 名称、原生 IPNS 名称或以 `/ipns/` 开头的地址会打开根域路径。表单通过 HTTP 跳转打开站点，关闭 JavaScript 时也能使用。

### Worker 发布

在项目目录运行 `node --test homepage/home.test.mjs` 可以检查页面语言、地址转换和静态资源路由。发布脚本通过 Cloudflare 的内容更新接口上传 `ethna-geo-gateway` 的模块，同时保留线上 Worker 的绑定和路由。[Cloudflare 内容更新接口](https://developers.cloudflare.com/api/resources/workers/subresources/scripts/subresources/content/methods/update/)

仓库迁移后，请在 Cloudflare Workers Builds 中核对 `ethna-geo-gateway` 绑定的仓库是否为 [eachroot/ethna-gateway](https://github.com/eachroot/ethna-gateway)，生产分支是否为 `main`。推送或合并到 `main` 后，检查对应提交的构建日志，确认先运行 `node --test homepage/home.test.mjs`，通过后执行 `node scripts/deploy-worker.mjs` 发布 Worker。发布命令提供 `CLOUDFLARE_ACCOUNT_ID`，Workers Builds 提供构建令牌。本地可运行 `node scripts/deploy-worker.mjs --dry-run` 检查上传清单。[Workers Builds 配置](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)

| 文件 | 上传类型 |
| --- | --- |
| `geo-worker.mjs`、`ipns-route.mjs`、`homepage/theme.mjs`、`homepage/home.mjs`、`homepage/error-page.mjs`、`homepage/seo.mjs` | `application/javascript+module` |
| `homepage/home.css`、`homepage/home.js`、`homepage/brand/logo.svg` | `text/plain` |
| `homepage/bricolage.woff2`、`homepage/brand/favicon.png`、`homepage/brand/favicon.ico`、`homepage/brand/apple-touch-icon.png`、`homepage/brand/social.png` | `application/octet-stream` |

### 品牌与搜索

字标沿用项目的 Bricolage Grotesque 字体并转为曲线。首页和网关提示页共用图标，分享卡片为 1200 × 630 PNG。[品牌文件](homepage/brand/) · [字体许可证](homepage/OFL-Bricolage-Grotesque.txt)

首页以根域为默认入口。`/?lang=en` 和 `/?lang=zh` 有各自的 canonical、语言标记和分享文案。`/sitemap.xml` 列出这三个入口，`/robots.txt` 指向站点地图。根域的 `/ipns/` 镜像带有 `X-Robots-Tag: noindex`，站点发布者通过各自的子域提供页面和相应的搜索元数据。
