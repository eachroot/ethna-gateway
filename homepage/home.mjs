import { ipnsName, isValidEnsName, singleEnsName } from "../ipns-route.mjs";
import {
    appleTouchIconPath, assetVersion, baseCss, brandHtml, escapeHtml, faviconIcoPath, faviconPath, fontPath,
    gatewayDomain, gatewayName, gatewayOrigin, iconLinks, langSwitchHtml, languageFor, logoPath, shareImagePath,
} from "./theme.mjs";
import { crawlerResources, indexMetadata } from "./seo.mjs";

const origin = gatewayOrigin;
const stylePath = `/_ethna/${assetVersion}/home.css`;
const scriptPath = `/_ethna/${assetVersion}/home.js`;
const ipnsKey = "k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w";
const ipnsShort = "k51qzi5u…qi5g16w";
const exampleSite = `https://puremix.${gatewayDomain}/`;
const examplePath = `${origin}/ipns/puremix.eth/`;
const exampleIpns = `${origin}/ipns/${ipnsKey}/`;
const dnslinkQuery = `https://dns.${gatewayDomain}/dns-query?name=_dnslink.puremix.eth&amp;type=TXT`;

const copy = {
    zh: {
        lang: "zh-CN",
        title: `${gatewayName} · ENS 与 IPNS 公共网关`,
        description: "在浏览器中通过 HTTPS 访问 .eth 网站或原生 IPNS 地址。网关支持 ENS 解析和 DNSLink 查询，也能保留 /ipns/ 路径。",
        skip: "跳到正文",
        nav: "主导航",
        navFeatures: "特性",
        navRoutes: "入口",
        navHow: "解析",
        navStart: "立即打开",
        h1Before: "ENS 与 IPNS 的",
        h1Key: "去中心化",
        h1After: "公共网关",
        lead: "无需插件或本地节点，在任意浏览器通过 HTTPS 直接打开 .eth 与 IPNS 网站。",
        label: "输入地址",
        placeholder: "puremix.eth",
        open: "打开",
        willOpen: "将打开",
        cannotOpen: "无法识别",
        invalidHint: "支持 puremix.eth、k51q… 或 /ipns/ 路径。",
        invalidTitle: "地址无法识别。",
        invalid: "请输入 .eth 名称（含多级子域）、原生 IPNS 名称或 /ipns/ 路径。",
        examples: "试试：",
        protoLabel: "支持的解析和访问协议",
        featTitle: "这个网关能做什么？",
        f1Title: "免插件直接打开",
        f1Text: "不用安装浏览器扩展或本地 IPFS 节点，输入域名即可访问。",
        f2Title: "三种访问入口",
        f2Text: "可通过站点子域名、/ipns/ 路径或 IPNS 公钥访问。",
        f3Title: "独立域名隔离",
        f3Text: "每个单级 .eth 域名都对应一个独立子域名，浏览器可以分别保存各站的数据和登录状态。",
        f4Title: "支持多级子域名",
        f4Text: "访问多级 .eth 域名时，网关会在沙盒中打开网页。点击站内链接仍会保留 /ipns/ 路径。",
        f5Title: "实时 DNSLink 探测",
        f5Text: "通过 Ethna DNS（dns.ethna.me）查询 _dnslink TXT 记录。",
        f6Title: "出错时提供处理建议",
        f6Text: "解析失败、节点超时或格式错误时给出明确原因与下一步操作。",
        routesTitle: "三种访问入口",
        aName: "站点子域",
        aText: "独立 HTTPS 域名 · 支持单级 .eth",
        bName: "/ipns/ 路径",
        bText: "保留地址栏路径 · 支持多级 .eth",
        cName: "原生 IPNS",
        cText: "无需 ENS · 支持 CIDv1 公钥与 PeerID",
        ensBlockTitle: "网关如何通过 ENS 和 DNSLink 找到网站",
        ensBlockText: "网关向 dns.ethna.me 查询 _dnslink.<name> TXT 记录，把便于记忆的 .eth 域名解析为对应的 IPNS 地址。",
        eqBlockTitle: "无需插件，加上后缀即开",
        eqBlockText: "不需要任何专用客户端。在 .eth 域名后加上 na.me，或通过 /ipns/ 路径即可直接在浏览器访问。",
        eqTitle: "网关转换",
        eqReplay: "重播",
        eqSr: "puremix.eth 加上 na.me，得到浏览器地址 puremix.ethna.me。",
        eqA: "ENS 名称",
        eqB: "加上网关后缀",
        eqC: "浏览器直接打开",
        eqIpnsA: "IPNS 目标",
        eqIpnsB: "使用主域名下的 /ipns/ 路径",
        eqIpnsC: "地址栏保留路径",
        seqBlockTitle: "三步打开站点",
        seqBlockText: "浏览器只需发起一次常规 HTTPS 请求，由 ethna.me 在后端完成 DNS 查询、IPNS 指针解析与 IPFS 内容读取。",
        seqBrowser: "浏览器",
        seqGateway: "ethna.me",
        seqDns: "DNS / IPNS",
        seqIpfs: "IPFS 节点",
        stepsTitle: "开始使用 ethna.me",
        st1Title: "01 · 输入名称",
        st1Text: "在顶部输入 .eth 域名、/ipns/ 路径或原生 IPNS 公钥。",
        st1Btn: "回到输入框",
        st2Title: "02 · 自动解析",
        st2Text: "网关读取 DNSLink 记录与最新 IPNS 指针，定位 IPFS 内容哈希。",
        st2Btn: "查看时序",
        st3Title: "03 · 安全打开",
        st3Text: "网关通过 HTTPS 返回网页，响应状态码为 200。",
        st3Btn: "打开示例",
        s1Link: "查看 _dnslink.puremix.eth 实时结果",
        s1LinkTpl: "查看 _dnslink.{name} 实时结果",
        dnsHide: "收起结果",
        dnsLoading: "正在向 dns.ethna.me 查询…",
        dnsRefresh: "重新查询",
        dnsEmpty: "未查到该名称的 DNSLink TXT 记录。",
        dnsError: "查询暂时失败，请稍后重试。",
        dnsRecord: "解析结果",
        current: "当前版本",
        footDns: "DNSLink 查询",
        footNative: "原生 IPNS",
        top: "回到顶部",
        footer: "EachRoot（森邻）",
        palettesLabel: "切换配色",
        pMint: "薄荷绿",
        pTerra: "陶土橙",
        pCobalt: "晴钴蓝",
        pLime: "酸柠黄",
        pLav: "淡紫",
    },
    en: {
        lang: "en",
        title: `${gatewayName} · Public ENS & IPNS gateway`,
        description: "Open ENS .eth websites and native IPNS addresses over HTTPS. Look up DNSLink records or keep the /ipns/ path in your browser.",
        skip: "Skip to content",
        nav: "Main navigation",
        navFeatures: "Features",
        navRoutes: "Routes",
        navHow: "Resolution",
        navStart: "Get Started",
        h1Before: "Public gateway for ",
        h1Key: "ENS & IPNS",
        h1After: " websites",
        lead: "Everything you need to effortlessly access content built with ENS and IPNS over HTTPS.",
        label: "Address",
        placeholder: "puremix.eth",
        open: "Open",
        willOpen: "Opens",
        cannotOpen: "Invalid",
        invalidHint: "Try puremix.eth, k51q…, or /ipns/.",
        invalidTitle: "Address not recognized.",
        invalid: "Enter a .eth name (including subdomains), native IPNS name, or /ipns/ path.",
        examples: "Try:",
        protoLabel: "Supported protocols & identifiers",
        featTitle: "Built for universal public access",
        f1Title: "No-extension access",
        f1Text: "Open decentralized sites directly in any standard browser over HTTPS.",
        f2Title: "Three live routes",
        f2Text: "Supports site subdomains, preserved /ipns/ paths, and native IPNS keys.",
        f3Title: "Dedicated origin",
        f3Text: "Single-label .eth names map to isolated origins with full storage support.",
        f4Title: "Subdomain compatible",
        f4Text: "Multi-level .eth names resolve cleanly under /ipns/ without losing paths.",
        f5Title: "Live DNSLink lookup",
        f5Text: "Inspect _dnslink TXT records with Ethna DNS at dns.ethna.me.",
        f6Title: "Clear error guidance",
        f6Text: "Actionable status pages when resolution fails or upstream nodes time out.",
        routesTitle: "Three live routes",
        aName: "Site subdomain",
        aText: "Dedicated origin · Single-label .eth",
        bName: "/ipns/ path",
        bText: "Preserves path · Multi-level .eth",
        cName: "Native IPNS",
        cText: "No ENS required · CIDv1 key & PeerID",
        ensBlockTitle: "Powered by ENS & DNSLink",
        ensBlockText: "The gateway queries _dnslink.<name> TXT records on dns.ethna.me to map human-readable .eth names to IPNS pointers.",
        eqBlockTitle: "Works anywhere",
        eqBlockText: "You don’t need any special software or extensions. Just append na.me or use /ipns/ and go.",
        eqTitle: "How it maps",
        eqReplay: "Replay",
        eqSr: "puremix.eth plus na.me gives the browser address puremix.ethna.me.",
        eqA: "ENS name",
        eqB: "Add gateway suffix",
        eqC: "Opens over HTTPS",
        eqIpnsA: "IPNS target",
        eqIpnsB: "Served under root path",
        eqIpnsC: "Path stays in address bar",
        seqBlockTitle: "Three steps to a page",
        seqBlockText: "Your browser makes a single HTTPS request while ethna.me handles DNSLink lookup, IPNS resolution, and IPFS retrieval.",
        seqBrowser: "Browser",
        seqGateway: "ethna.me",
        seqDns: "DNS / IPNS",
        seqIpfs: "IPFS Node",
        stepsTitle: "Get started with ethna.me",
        st1Title: "01 · Enter a name",
        st1Text: "Type any .eth domain, /ipns/ path, or native IPNS key at the top.",
        st1Btn: "Try an address",
        st2Title: "02 · Automatic resolution",
        st2Text: "The gateway resolves DNSLink and the latest IPNS pointer to an IPFS CID.",
        st2Btn: "See sequence",
        st3Title: "03 · Open over HTTPS",
        st3Text: "Served directly with HTTP 200 in your browser.",
        st3Btn: "Open example",
        s1Link: "Inspect live _dnslink.puremix.eth query",
        s1LinkTpl: "Inspect live _dnslink.{name} query",
        dnsHide: "Hide result",
        dnsLoading: "Querying dns.ethna.me…",
        dnsRefresh: "Refresh",
        dnsEmpty: "No DNSLink TXT record found for this name.",
        dnsError: "Lookup failed. Please try again.",
        dnsRecord: "Record",
        current: "CID",
        footDns: "DNSLink query",
        footNative: "Native IPNS",
        top: "Back to top",
        footer: "EachRoot",
        palettesLabel: "Switch palette",
        pMint: "Mint",
        pTerra: "Terracotta",
        pCobalt: "Cobalt",
        pLime: "Lime",
        pLav: "Lavender",
    },
};

export function siteDestination(input) {
    const value = input.trim();
    if (!value || value.length > 2048 || /[\u0000-\u0020\u007f\\]/u.test(value)) {
        return null;
    }
    const pathPrefix = /^(?:ipns:\/\/|\/ipns\/|https:\/\/ethna\.me\/ipns\/)/i.exec(value);
    const [, name, suffix = ""] = /^([^/?#]+)([/?#].*)?$/.exec(value.slice(pathPrefix?.[0].length ?? 0)) ?? [];
    if (!name) {
        return null;
    }
    const isEns = isValidEnsName(name);
    const singleLabel = name.match(singleEnsName)?.[1].toLowerCase();
    if (!isEns && (!ipnsName.test(name) || (!pathPrefix && name.length < 32))) {
        return null;
    }

    const tail = suffix.startsWith("/") ? suffix : `/${suffix}`;
    if (/(^|\/)\.\.?(\/|$)/.test(tail.split(/[?#]/)[0])) {
        return null;
    }
    if (singleLabel && !pathPrefix) {
        return new URL(`https://${singleLabel}.${gatewayDomain}${tail}`);
    }
    const sitePath = `/ipns/${isEns ? name.toLowerCase() : name}`;
    const target = new URL(`${origin}${sitePath}${tail}`);
    return target.pathname.startsWith(`${sitePath}/`) ? target : null;
}

function markup(url, language, invalidInput) {
    const t = copy[language];
    const invalid = invalidInput !== null;
    const inputValue = invalid ? escapeHtml(invalidInput.slice(0, 2048)) : "";
    const home = `/?lang=${language}`;

    return `<!doctype html>
<html lang="${t.lang}" id="top">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(t.description)}">
    <meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#101110" media="(prefers-color-scheme: dark)">
    <title>${escapeHtml(t.title)}</title>
    ${invalid ? '<meta name="robots" content="noindex">' : indexMetadata(url, language, t)}
    ${language === "en" ? `<link rel="preload" href="${fontPath}" as="font" type="font/woff2" crossorigin>` : ""}
    <link rel="stylesheet" href="${stylePath}">
    ${iconLinks()}
    <script src="${scriptPath}" defer></script>
</head>
<body>
    <a class="skip" href="#main">${t.skip}</a>
    <header class="bar">
        <div class="wrap bar-inner">
            ${brandHtml(home)}
            <nav aria-label="${t.nav}">
                <a class="nav-section" href="#features">${t.navFeatures}</a>
                <a class="nav-section" href="#routes">${t.navRoutes}</a>
                <a class="nav-section" href="#how">${t.navHow}</a>
                <div class="palette-bar" role="group" aria-label="${t.palettesLabel}" data-palette-bar>
                    <button type="button" class="pal-btn is-active" data-palette="mint" aria-pressed="true" aria-label="${t.pMint}" title="${t.pMint}"><span class="pal-dot pal-mint"></span></button>
                    <button type="button" class="pal-btn" data-palette="terracotta" aria-pressed="false" aria-label="${t.pTerra}" title="${t.pTerra}"><span class="pal-dot pal-terra"></span></button>
                    <button type="button" class="pal-btn" data-palette="cobalt" aria-pressed="false" aria-label="${t.pCobalt}" title="${t.pCobalt}"><span class="pal-dot pal-cobalt"></span></button>
                    <button type="button" class="pal-btn" data-palette="lime" aria-pressed="false" aria-label="${t.pLime}" title="${t.pLime}"><span class="pal-dot pal-lime"></span></button>
                    <button type="button" class="pal-btn" data-palette="lavender" aria-pressed="false" aria-label="${t.pLav}" title="${t.pLav}"><span class="pal-dot pal-lav"></span></button>
                </div>
                ${langSwitchHtml(language, "/?lang=zh", "/?lang=en")}
                <a class="limo-cta nav-cta" href="#site-address">${t.navStart}</a>
            </nav>
        </div>
    </header>

    <main id="main">
        <!-- 1. Centered Hero with pixel-block motif & mint-green keyword highlight -->
        <section class="wrap hero" aria-labelledby="page-title">
            <div class="hero-globe-wrap" data-hero-globe aria-hidden="true">
                <canvas class="hero-globe" width="420" height="420"></canvas>
            </div>
            <svg class="hero-pixels" viewBox="0 0 280 56" width="280" height="56" fill="none" aria-hidden="true">
                <rect x="20" y="18" width="12" height="12" fill="currentColor" opacity="0.14"/>
                <rect x="44" y="6" width="12" height="12" fill="currentColor" opacity="0.22"/>
                <rect x="68" y="30" width="12" height="12" fill="var(--mint)"/>
                <rect x="104" y="18" width="12" height="12" fill="currentColor" opacity="0.18"/>
                <rect x="134" y="6" width="12" height="12" fill="var(--mint)"/>
                <rect x="164" y="30" width="12" height="12" fill="currentColor" opacity="0.14"/>
                <rect x="200" y="18" width="12" height="12" fill="var(--peach)"/>
                <rect x="236" y="8" width="12" height="12" fill="currentColor" opacity="0.2"/>
            </svg>
            <div class="hero-main">
                <h1 id="page-title">${t.h1Before}<span class="h1-mark">${t.h1Key}</span>${t.h1After}</h1>
                <p class="hero-lead">${t.lead}</p>
                <form class="open" action="/" method="get" data-open>
                    <input type="hidden" name="lang" value="${language}">
                    <label class="sr-only" for="site-address">${t.label}</label>
                    <div class="field limo-field${invalid ? " is-invalid" : ""}">
                        <div class="field-input">
                            <span class="field-ico" aria-hidden="true">
                                <svg width="18" height="18" viewBox="0 0 18 18" shape-rendering="crispEdges" focusable="false">
                                    <path fill="currentColor" fill-rule="evenodd" d="M6 1h6v1h2v1h1v1h1v2h1v6h-1v2h-1v1h-1v1h-2v1H6v-1H4v-1H3v-1H2v-2H1V6h1V4h1V3h1V2h2ZM6 3v1H4v2H3v6h1v2h2v1h6v-1h2v-2h1V6h-1V4h-2V3Z"/>
                                    <path fill="currentColor" d="M2 8h14v2H2Zm5-4h1v2H7v6h1v2H7v-2H6V6h1Zm3 0h1v2h1v6h-1v2h-1v-2h1V6h-1Z"/>
                                </svg>
                            </span>
                            <input id="site-address" name="site" type="text" inputmode="url" enterkeyhint="go" maxlength="2048" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${t.placeholder}" value="${inputValue}" required${invalid ? ' aria-invalid="true" aria-describedby="address-error"' : ""}>
                        </div>
                        <button class="btn limo-btn" type="submit">${t.open} <span class="btn-arrow" aria-hidden="true">→</span></button>
                    </div>
                    ${invalid ? `<p id="address-error" class="form-error" role="alert"><strong>${t.invalidTitle}</strong> ${t.invalid}</p>` : ""}
                    <p class="preview" data-preview data-ok="${t.willOpen}" data-bad="${t.cannotOpen}" data-hint="${escapeHtml(t.invalidHint)}">
                        <span class="preview-k" data-preview-k>${t.willOpen}</span>
                        <span class="preview-v" data-preview-v>https://puremix.eth<span class="na">na.me</span></span>
                    </p>
                    <p class="sr-only" aria-live="polite" data-preview-live></p>
                </form>
                <p class="examples">${t.examples}
                    <span class="example-item"><a href="${exampleSite}" data-fill="puremix.eth">puremix.ethna.me</a><a class="example-go" href="${exampleSite}" aria-label="${escapeHtml(t.open)} puremix.ethna.me">${escapeHtml(t.open)}</a></span>
                    <span class="example-item"><a href="${examplePath}" data-fill="/ipns/puremix.eth">ethna.me/ipns/puremix.eth</a><a class="example-go" href="${examplePath}" aria-label="${escapeHtml(t.open)} ethna.me/ipns/puremix.eth">${escapeHtml(t.open)}</a></span>
                </p>
            </div>
        </section>

        <!-- 2. Protocol Strip Bar (hard offset shadow pill) -->
        <section class="wrap proto-wrap" aria-label="${t.protoLabel}">
            <div class="proto-bar">
                <span class="proto-label">${t.protoLabel}</span>
                <ul class="proto-list">
                    <li>ENS (.eth)</li>
                    <li>DNSLink</li>
                    <li>IPNS</li>
                    <li>IPFS</li>
                    <li>CIDv1</li>
                    <li>PeerID</li>
                    <li>HTTPS</li>
                </ul>
            </div>
        </section>

        <!-- 3. 2x3 Feature Grid with Pixel-Art SVG Icons -->
        <section class="wrap sec-white" id="features" aria-labelledby="feat-title">
            <h2 id="feat-title" class="sec-title">${t.featTitle}</h2>
            <ul class="feat-grid">
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M2 4h20v1h1v14h-1v1H2v-1H1V5h1Z"/>
                        <path fill="var(--mint, #c3efd7)" d="M3 6h18v3H3z"/>
                        <path fill="var(--paper, #fff)" d="M3 10h18v8H3z"/>
                        <path fill="currentColor" d="M4 7h2v1H4zm3 0h2v1H7zm6 3h5v2h-2v1h3v2h-2v1h-2v1h-2v2H9v-2h1v-2H7v-2h2v-1h2v-1h2Z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M13 11h3v1h-2v2h3v1h-2v1h-2v1h-2v-2h1v-1H9v-1h2v-1h2Z"/>
                    </svg>
                    <h3>${t.f1Title}</h3>
                    <p>${t.f1Text}</p>
                </li>
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M6 11h7V4h5v2h-3v5h3v2h-3v5h3v2h-5v-7H6Z"/>
                        <path fill="currentColor" d="M2 8h6v1h1v6H8v1H2v-1H1V9h1Zm16-6h4v1h1v4h-1v1h-4V7h-1V3h1Zm0 7h4v1h1v4h-1v1h-4v-1h-1v-4h1Zm0 7h4v1h1v4h-1v1h-4v-1h-1v-4h1Z"/>
                        <path fill="var(--mint, #c3efd7)" d="M3 10h4v4H3zm16-6h2v2h-2zm0 14h2v2h-2z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M19 11h2v2h-2z"/>
                    </svg>
                    <h3>${t.f2Title}</h3>
                    <p>${t.f2Text}</p>
                </li>
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M1 2h6v2H3v4H1zm16 0h6v6h-2V4h-4zM1 16h2v4h4v2H1zm20 0h2v6h-6v-2h4zM1 10h2v4H1zm20 0h2v4h-2z"/>
                        <path fill="currentColor" d="M10 5h4v1h2v2h1v3h2v7h-1v1H6v-1H5v-7h2V8h1V6h2z"/>
                        <path fill="var(--paper, #fff)" d="M10 7h4v1h1v3H9V8h1Z"/>
                        <path fill="var(--mint, #c3efd7)" d="M7 12h10v5H7z"/>
                        <path fill="currentColor" d="M11 13h2v3h-2z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M16 5h2v2h-2z"/>
                    </svg>
                    <h3>${t.f3Title}</h3>
                    <p>${t.f3Text}</p>
                </li>
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M11 5h2v4h6v4h-2v-2h-4v2h-2v-2H7v2H5V9h6ZM5 15h2v3h4v2H3v-2h2zm12 0h2v3h2v2h-6v-2h2Z"/>
                        <path fill="currentColor" d="M8 2h8v5H8zM2 12h7v5H2zm13 0h7v5h-7zM1 19h5v3H1zm7 0h5v3H8zm6 0h4v3h-4zm5 0h4v3h-4z"/>
                        <path fill="var(--mint, #c3efd7)" d="M9 3h6v3H9zM3 13h5v3H3zm13 0h5v3h-5z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M2 20h3v1H2zm7 0h3v1H9zm6 0h2v1h-2zm5 0h2v1h-2z"/>
                    </svg>
                    <h3>${t.f4Title}</h3>
                    <p>${t.f4Text}</p>
                </li>
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M2 5h12v1h1v13H2v-1H1V6h1Z"/>
                        <path fill="var(--mint, #c3efd7)" d="M3 7h10v10H3Z"/>
                        <path fill="currentColor" d="M4 9h6v1H4zm0 3h7v1H4zm0 3h4v1H4z"/>
                        <path fill="currentColor" d="M12 4h6v1h2v2h1v6h-1v2h-1v1h2v2h2v3h-3v-1h-2v-2h-2v-2h-4v-1h-2v-2H9V7h1V5h2Z"/>
                        <path fill="var(--paper, #fff)" d="M12 6h6v1h1v6h-1v1h-6v-1h-1V7h1Z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M13 8h4v1h-4zm0 2h4v1h-4zm6 7h1v1h2v2h-1v-1h-2z"/>
                    </svg>
                    <h3>${t.f5Title}</h3>
                    <p>${t.f5Text}</p>
                </li>
                <li class="feat-item" data-reveal>
                    <svg class="px-ico" viewBox="0 0 24 24" width="48" height="48" shape-rendering="crispEdges" aria-hidden="true">
                        <path fill="currentColor" d="M2 4h20v1h1v14h-1v1H2v-1H1V5h1Z"/>
                        <path fill="var(--mint, #c3efd7)" d="M3 6h18v2H3z"/>
                        <path fill="var(--paper, #fff)" d="M3 10h18v8H3z"/>
                        <path fill="currentColor" d="M4 11h2v1h1v1h1v2H7v1H6v1H4v-2h2v-2H4Zm5 4h3v2H9Zm7-5h2v1h1v1h1v1h1v2h-1v1h-1v1h-1v1h-2v-2h1v-1h-4v-2h4v-1h-1Z"/>
                        <path fill="var(--peach, #f7cbb2)" d="M17 12h1v1h2v2h-2v1h-1v-2h-3v-1h3Z"/>
                    </svg>
                    <h3>${t.f6Title}</h3>
                    <p>${t.f6Text}</p>
                </li>
            </ul>
        </section>

        <!-- 4. Solid Black Pixel-Stepped Band: Three Live Routes -->
        <section class="band-black" id="routes" aria-labelledby="routes-title">
            <div class="pixel-edge pixel-edge-top-black" aria-hidden="true"></div>
            <div class="wrap band-inner">
                <h2 id="routes-title" class="band-title">${t.routesTitle}</h2>
                <ol class="routes">
                    <li class="route-card" data-reveal>
                        <div class="route-head">
                            <span class="route-badge">A</span>
                            <h3>${t.aName}</h3>
                        </div>
                        <a class="route-url" href="${exampleSite}">puremix.ethna.me</a>
                        <p>${t.aText}</p>
                    </li>
                    <li class="route-card" data-reveal>
                        <div class="route-head">
                            <span class="route-badge">B</span>
                            <h3>${t.bName}</h3>
                        </div>
                        <a class="route-url" href="${examplePath}">ethna.me/ipns/puremix.eth</a>
                        <p>${t.bText}</p>
                    </li>
                    <li class="route-card" data-reveal>
                        <div class="route-head">
                            <span class="route-badge">C</span>
                            <h3>${t.cName}</h3>
                        </div>
                        <a class="route-url" href="${exampleIpns}">ethna.me/ipns/${ipnsShort}</a>
                        <p>${t.cText}</p>
                    </li>
                </ol>
            </div>
            <div class="pixel-edge pixel-edge-bot-black" aria-hidden="true"></div>
        </section>

        <!-- 5. Alternating 2-Column Visual Blocks (Powered by ENS + Sequence Diagram) -->
        <section class="wrap sec-white" id="how" aria-labelledby="how-title">
            <div class="split-block">
                <div class="split-vis dns-diag" data-reveal aria-hidden="true">
                    <svg viewBox="0 0 360 220" width="360" height="220" fill="none">
                        <!-- Top node: .eth domain -->
                        <g class="dns-n1">
                            <rect x="64" y="16" width="232" height="50" rx="10" class="dns-card-shadow" />
                            <rect x="60" y="12" width="232" height="50" rx="10" class="dns-card-white" />
                            <polygon points="88,26 97,37 88,48 79,37" stroke="currentColor" stroke-width="1.8" fill="var(--mint)"/>
                            <text class="dns-card-text" x="112" y="42">puremix.eth</text>
                        </g>

                        <!-- Connector + TXT badge -->
                        <line x1="176" y1="62" x2="176" y2="152" class="dns-dash" pathLength="100" />
                        <g class="dns-n2">
                            <rect x="94" y="92" width="164" height="28" rx="6" class="dns-card-peach" />
                            <text class="dns-badge-text" x="176" y="110" text-anchor="middle">_dnslink · TXT</text>
                        </g>

                        <!-- Bottom node: IPNS target -->
                        <g class="dns-n3">
                            <rect x="34" y="156" width="292" height="52" rx="10" class="dns-card-shadow" />
                            <rect x="30" y="152" width="292" height="52" rx="10" class="dns-card-mint" />
                            <text class="dns-card-text" x="176" y="183" text-anchor="middle">dnslink=/ipns/k51q…</text>
                        </g>
                    </svg>
                </div>
                <div class="split-copy">
                    <h2>${t.ensBlockTitle}</h2>
                    <p>${escapeHtml(t.ensBlockText)}</p>
                    <div class="diag-foot">
                        <a class="limo-cta dns-trigger" href="${dnslinkQuery}" data-dns-trigger data-name="puremix.eth" data-open-label="${escapeHtml(t.s1Link)}" data-open-tpl="${escapeHtml(t.s1LinkTpl)}" data-close-label="${escapeHtml(t.dnsHide)}" aria-expanded="false" aria-controls="dnslink-panel">
                            <span data-dns-label>${t.s1Link}</span> <span class="dns-caret" aria-hidden="true">↓</span>
                        </a>
                        <div id="dnslink-panel" class="dns-panel" data-dns-panel hidden
                            data-loading="${escapeHtml(t.dnsLoading)}"
                            data-refresh="${escapeHtml(t.dnsRefresh)}"
                            data-empty="${escapeHtml(t.dnsEmpty)}"
                            data-error="${escapeHtml(t.dnsError)}"
                            data-record="${escapeHtml(t.dnsRecord)}"
                            aria-live="polite">
                        </div>
                    </div>
                </div>
            </div>

            <div class="split-block split-eq">
                <div class="split-copy">
                    <h2>${t.eqBlockTitle}</h2>
                    <p>${t.eqBlockText}</p>
                </div>
                <figure class="eq limo-card" data-eq
                    data-ens-a="${escapeHtml(t.eqA)}"
                    data-ens-b="${escapeHtml(t.eqB)}"
                    data-ens-c="${escapeHtml(t.eqC)}"
                    data-ipns-a="${escapeHtml(t.eqIpnsA)}"
                    data-ipns-b="${escapeHtml(t.eqIpnsB)}"
                    data-ipns-c="${escapeHtml(t.eqIpnsC)}">
                    <figcaption class="eq-head">
                        <span>${t.eqTitle}</span>
                        <button class="eq-replay" type="button" data-replay hidden>${t.eqReplay} <span aria-hidden="true">↻</span></button>
                    </figcaption>
                    <p class="sr-only">${t.eqSr}</p>
                    <div class="eq-body" aria-hidden="true">
                        <div class="eq-row eq-a">
                            <span class="eq-op"></span>
                            <code class="eq-v" data-eq-a>puremix.eth</code>
                            <p class="eq-note" data-eq-na>${t.eqA}</p>
                        </div>
                        <div class="eq-row eq-b">
                            <span class="eq-op">+</span>
                            <code class="eq-v" data-eq-b><span class="ghost">puremix.eth</span><span class="na">na.me</span></code>
                            <p class="eq-note" data-eq-nb>${t.eqB}</p>
                        </div>
                        <div class="eq-rule"></div>
                        <a class="eq-row eq-c" data-eq-link href="${exampleSite}" tabindex="-1">
                            <span class="eq-op">=</span>
                            <code class="eq-v" data-eq-c>puremix.<span class="na">ethna.me</span></code>
                            <p class="eq-note" data-eq-nc>${t.eqC}</p>
                        </a>
                    </div>
                </figure>
            </div>

            <div class="split-block split-seq">
                <figure class="viz viz-sequence limo-card" data-reveal aria-label="${t.howTitle}">
                    <svg viewBox="0 0 760 250" width="760" height="250" fill="none">
                        <g class="seq-actors">
                            <a href="${exampleSite}">
                                <rect x="30" y="16" width="120" height="34" class="viz-end-box" />
                                <svg class="seq-end-ico" x="40" y="26" width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">
                                    <path fill="currentColor" fill-rule="evenodd" d="M2 2h10v1h1v8h-1v1H2v-1H1V3h1ZM2 5v6h10V5ZM3 3v1h1V3Zm2 0v1h1V3Z"/>
                                    <path fill="var(--mint, #c3efd7)" d="M4 7h6v2H4Z"/>
                                </svg>
                                <text class="viz-end-code" x="98" y="38" text-anchor="middle">${t.seqBrowser}</text>
                            </a>
                            <rect x="220" y="16" width="120" height="34" class="viz-box" />
                            <svg x="229" y="26" width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">
                                <path fill="currentColor" d="M6 1h2v3H6ZM1 6h3v2H1Zm9 0h3v2h-3Zm-4 4h2v3H6Z"/>
                                <path fill="currentColor" d="M5 3h4v1h1v1h1v4h-1v1H9v1H5v-1H4V9H3V5h1V4h1Z"/>
                                <path fill="var(--mint, #c3efd7)" d="M6 5h2v1h1v2H8v1H6V8H5V6h1Z"/>
                            </svg>
                            <text class="viz-code" x="289" y="38" text-anchor="middle">${t.seqGateway}</text>
                            <rect x="410" y="16" width="120" height="34" class="viz-box" />
                            <svg x="417" y="26" width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">
                                <path fill="currentColor" d="M4 1h8v12H4v-1H2v-1h1V9H2V8h1V6H2V5h1V3H2V2h2Z"/>
                                <path fill="var(--peach, #f7cbb2)" d="M5 2h6v10H5Z"/>
                                <path fill="currentColor" d="M6 4h4v1H6Zm0 2h4v1H6Zm0 2h3v1H6Z"/>
                            </svg>
                            <text class="viz-code" x="480" y="38" text-anchor="middle">${t.seqDns}</text>
                            <rect x="600" y="16" width="120" height="34" class="viz-box" />
                            <svg x="609" y="26" width="14" height="14" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true">
                                <path fill="currentColor" d="M6 1h2v1h2v1h2v1h1v6h-1v1h-2v1H8v1H6v-1H4v-1H2v-1H1V4h1V3h2V2h2Z"/>
                                <path fill="var(--mint, #c3efd7)" d="M6 2h2v1h2v1h1v1H9v1H5V5H3V4h1V3h2ZM2 6h2v1h2v4H4v-1H2Z"/>
                                <path fill="var(--peach, #f7cbb2)" d="M8 7h2V6h2v4h-2v1H8Z"/>
                            </svg>
                            <text class="viz-code" x="670" y="38" text-anchor="middle">${t.seqIpfs}</text>
                        </g>
                        <line x1="90" y1="50" x2="90" y2="232" class="seq-line" />
                        <line x1="280" y1="50" x2="280" y2="232" class="seq-line" />
                        <line x1="470" y1="50" x2="470" y2="232" class="seq-line" />
                        <line x1="660" y1="50" x2="660" y2="232" class="seq-line" />

                        <path class="seq-arrow seq-a1" d="M90 88 H274" pathLength="100" />
                        <text class="viz-code" x="185" y="80" text-anchor="middle">puremix.ethna.me</text>
                        <path class="seq-arrow seq-a2" d="M280 118 H464" pathLength="100" />
                        <text class="viz-tag" x="375" y="110" text-anchor="middle">01 · _dnslink TXT</text>

                        <path class="seq-arrow seq-ret seq-a3" d="M470 148 H286" pathLength="100" />
                        <text class="viz-sub" x="375" y="140" text-anchor="middle">02 · /ipns/k51q…</text>
                        <path class="seq-arrow seq-a4" d="M280 178 H654" pathLength="100" />
                        <text class="viz-tag" x="470" y="170" text-anchor="middle">/ipfs/&lt;CID&gt;</text>

                        <path class="seq-arrow seq-ret seq-a5" d="M660 212 H96" pathLength="100" />
                        <text class="viz-tag" x="185" y="204" text-anchor="middle">03 · HTTPS 200</text>
                    </svg>
                </figure>
                <div class="split-copy">
                    <h2 id="how-title">${t.seqBlockTitle}</h2>
                    <p>${t.seqBlockText}</p>
                </div>
            </div>
        </section>

        <!-- 6. Mint-Green Pixel-Stepped Onboarding Band -->
        <section class="band-mint" aria-labelledby="steps-title">
            <div class="pixel-edge pixel-edge-top-mint" aria-hidden="true"></div>
            <div class="wrap band-inner steps-inner">
                <h2 id="steps-title" class="band-title">${t.stepsTitle}</h2>
                <ol class="steps-stack">
                    <li class="step-item" data-reveal>
                        <div class="step-head">
                            <div class="step-ico" aria-hidden="true">
                                <svg width="24" height="24" viewBox="0 0 24 24" shape-rendering="crispEdges" focusable="false">
                                    <path fill="currentColor" d="M3 5h18v1h2v12h-2v1H3v-1H1V6h2Z"/>
                                    <path fill="var(--mint, #c3efd7)" d="M4 7h16v1h1v8h-1v1H4v-1H3V8h1Z"/>
                                    <path fill="currentColor" d="M5 11h3v2H5zm4 0h3v2H9zm5-3h6v2h-2v4h2v2h-6v-2h2v-4h-2Z"/>
                                </svg>
                            </div>
                            <h3>${t.st1Title}</h3>
                        </div>
                        <p>${t.st1Text}</p>
                        <a class="limo-cta limo-cta-white" href="#site-address">${t.st1Btn}</a>
                    </li>
                    <li class="step-item" data-reveal>
                        <div class="step-head">
                            <div class="step-ico" aria-hidden="true">
                                <svg width="24" height="24" viewBox="0 0 24 24" shape-rendering="crispEdges" focusable="false">
                                    <path fill="currentColor" d="M9 1h6v3h2V3h3v2h1v2h-1v2h3v6h-3v2h1v2h-1v2h-3v-1h-2v3H9v-3H7v1H4v-2H3v-2h1v-2H1V9h3V7H3V5h1V3h3v1h2Z"/>
                                    <path fill="var(--mint, #c3efd7)" d="M9 5h6v1h3v3h1v6h-1v3h-3v1H9v-1H6v-3H5V9h1V6h3Z"/>
                                    <path fill="currentColor" d="M10 8h4v1h1v1h1v4h-1v1h-1v1h-4v-1H9v-1H8v-4h1V9h1Z"/>
                                    <rect x="10" y="10" width="4" height="4" fill="var(--peach, #f7cbb2)"/>
                                </svg>
                            </div>
                            <h3>${t.st2Title}</h3>
                        </div>
                        <p>${t.st2Text}</p>
                        <a class="limo-cta limo-cta-white" href="#how">${t.st2Btn}</a>
                    </li>
                    <li class="step-item" data-reveal>
                        <div class="step-head">
                            <div class="step-ico" aria-hidden="true">
                                <svg width="24" height="24" viewBox="0 0 24 24" shape-rendering="crispEdges" focusable="false">
                                    <path fill="currentColor" d="M9 2h6v1h2v2h2v6h-2V6h-2V4H9v2H7v5H5V5h2V3h2Z"/>
                                    <path fill="currentColor" d="M4 10h16v1h1v10h-1v1H4v-1H3V11h1Z"/>
                                    <path fill="var(--mint, #c3efd7)" d="M5 12h14v8H5Z"/>
                                    <path fill="currentColor" d="M15 13h3v2h-2v1h-1v1h-1v2h-3v-1h-1v-1H8v-2h3v1h2v-1h1v-1h1Z"/>
                                </svg>
                            </div>
                            <h3>${t.st3Title}</h3>
                        </div>
                        <p>${t.st3Text}</p>
                        <a class="limo-cta limo-cta-white" href="${exampleSite}">${t.st3Btn}</a>
                    </li>
                </ol>
            </div>
            <div class="pixel-edge pixel-edge-bot-mint" aria-hidden="true"></div>
        </section>
    </main>

    <!-- 7. Rounded Card Footer with Hard Offset Shadow -->
    <footer class="wrap foot-wrap">
        <div class="foot-card">
            <div class="foot-top">
                <div class="foot-brand">
                    ${brandHtml(home)}
                </div>
                <ul class="foot-links">
                    <li><a href="#features">${t.navFeatures}</a></li>
                    <li><a href="#routes">${t.navRoutes}</a></li>
                    <li><a href="#how">${t.navHow}</a></li>
                    <li><a href="${dnslinkQuery}">${t.footDns}</a></li>
                    <li><a href="/?lang=zh">中文</a></li>
                    <li><a href="/?lang=en">English</a></li>
                </ul>
            </div>
            <div class="foot-bot">
                <p class="foot-note">${gatewayName} · <a href="https://github.com/eachroot">${t.footer}</a></p>
                <ul class="foot-links">
                    <li><a href="${exampleSite}">puremix.ethna.me</a></li>
                    <li><a href="${examplePath}">/ipns/puremix.eth</a></li>
                    <li><a href="${exampleIpns}">${t.footNative}</a></li>
                    <li><a href="#top">${t.top} ↑</a></li>
                </ul>
            </div>
        </div>
    </footer>
</body>
</html>`;
}

export async function lookupDnslink(request, url, originToken) {
    const jsonHeaders = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
    };
    if (request.method !== "GET") {
        return new Response(JSON.stringify({ ok: false, error: "method_not_allowed" }), {
            status: 405,
            headers: { ...jsonHeaders, Allow: "GET" },
        });
    }
    const raw = (url.searchParams.get("name") || "puremix.eth").trim().toLowerCase();
    if (!isValidEnsName(raw)) {
        return new Response(JSON.stringify({ ok: false, error: "invalid_name" }), {
            status: 400,
            headers: jsonHeaders,
        });
    }
    const name = raw;
    const query = `_dnslink.${name}`;
    const target = `https://dns.${gatewayDomain}/dns-query?name=${encodeURIComponent(query)}&type=TXT`;
    const headers = { Accept: "application/dns-json" };
    if (originToken) {
        headers["X-Ethna-Origin-Token"] = originToken;
    }

    const started = Date.now();
    try {
        const res = await fetch(target, { headers, cache: "no-store" });
        const ms = Date.now() - started;
        if (!res.ok) {
            return new Response(JSON.stringify({ ok: false, name, query, status: res.status, ms }), {
                status: 502,
                headers: jsonHeaders,
            });
        }
        const data = await res.json();
        const answers = Array.isArray(data.Answer) ? data.Answer : [];
        const txt = answers.find((item) => item?.type === 16 && typeof item.data === "string");
        const record = txt ? txt.data.replace(/^"|"$/g, "") : "";
        return new Response(JSON.stringify({
            ok: Boolean(record),
            name,
            query,
            record,
            ttl: txt?.TTL ?? txt?.ttl ?? null,
            dnsStatus: data.Status ?? null,
            ms,
            source: `dns.${gatewayDomain}`,
        }), { status: 200, headers: jsonHeaders });
    } catch {
        return new Response(JSON.stringify({ ok: false, name, query, error: "upstream_failed" }), {
            status: 502,
            headers: jsonHeaders,
        });
    }
}

export function createHomepage(stylesheet, script, font, brand) {
    const assets = new Map([
        [stylePath, { body: `${baseCss(fontPath)}\n${stylesheet}`, type: "text/css; charset=utf-8" }],
        [scriptPath, { body: script, type: "text/javascript; charset=utf-8" }],
        [fontPath, { body: font, type: "font/woff2", cors: true }],
        [logoPath, { body: brand.logo, type: "image/svg+xml" }],
        [shareImagePath, { body: brand.social, type: "image/png" }],
        [faviconPath, { body: brand.favicon, type: "image/png" }],
        [faviconIcoPath, { body: brand.ico, type: "image/x-icon" }],
        [appleTouchIconPath, { body: brand.apple, type: "image/png" }],
        ...crawlerResources,
    ]);
    return (request, url) => {
        const asset = assets.get(url.pathname);
        if (url.pathname !== "/" && !asset) {
            return null;
        }
        const headers = {
            "Cache-Control": "no-store",
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
        };
        const head = request.method === "HEAD";
        if (!head && request.method !== "GET") {
            return new Response("GET and HEAD only.", { status: 405, headers: { ...headers, Allow: "GET, HEAD" } });
        }
        if (url.protocol === "http:") {
            return Response.redirect(`${origin}${url.pathname}${url.search}`, 308);
        }
        if (asset) {
            const immutable = url.pathname.startsWith(`/_ethna/${assetVersion}/`);
            const assetHeaders = {
                ...headers,
                "Content-Type": asset.type,
                "Cache-Control": immutable ? "public, max-age=31536000, immutable" : "public, max-age=3600",
            };
            if (asset.cors) {
                // Error pages on site subdomains load the same font.
                assetHeaders["Access-Control-Allow-Origin"] = "*";
            }
            return new Response(head ? null : asset.body, { headers: assetHeaders });
        }

        const input = url.searchParams.get("site");
        const target = input === null ? null : siteDestination(input);
        if (target) {
            return new Response(null, { status: 303, headers: { ...headers, Location: target.href } });
        }
        const language = languageFor(request, url);
        return new Response(head ? null : markup(url, language, input), {
            status: input === null ? 200 : 400,
            headers: {
                ...headers,
                "Content-Type": "text/html; charset=utf-8",
                "Content-Language": copy[language].lang,
                "Content-Security-Policy": "default-src 'none'; style-src 'self'; script-src 'self'; font-src 'self'; connect-src 'self'; img-src 'self' data:; form-action 'self' https://*.ethna.me; base-uri 'none'; frame-ancestors 'none'",
                "Vary": "Accept-Language",
            },
        });
    };
}
