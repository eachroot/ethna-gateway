import {
    baseCss, brandHtml, escapeHtml, fontPath, gatewayDomain, gatewayName, gatewayOrigin, iconLinks, langSwitchHtml, languageFor,
} from "./theme.mjs";

export { gatewayDomain };

// Error pages may be served from any *.ethna.me host, so assets are referenced absolutely.
let assetOrigin = gatewayOrigin;
export function setAssetOrigin(origin) {
    assetOrigin = origin;
}

export function wantsHtml(request) {
    const accept = request?.headers?.get("Accept") ?? "";
    return !accept || /\btext\/html\b|\bapplication\/xhtml\+xml\b/i.test(accept);
}

export function classifyGatewayError(status, bodyText = "") {
    const text = String(bodyText || "").toLowerCase();
    if (/failed to resolve|could not resolve|cannot resolve|can't resolve|no dnslink|nxdomain|no link named|dnslink.*not found/.test(text)) {
        return "resolve-failed";
    }
    if (/invalid path|invalid ipns|invalid name|malformed/.test(text)) {
        return "invalid-address";
    }
    if (status === 400) {
        return "invalid-address";
    }
    if (status === 404) {
        return "resolve-failed";
    }
    return "site-unreadable";
}

const copy = {
    zh: {
        lang: "zh-CN",
        home: "首页",
        attempt: "你访问的地址",
        edit: "改地址",
        retry: "重试",
        later: "稍后再来",
        useful: "有用",
        useless: "没用",
        retryNow: "重新打开",
        editLabel: "修改地址",
        open: "打开",
        placeholder: "puremix.eth",
        dnslink: "查看这个名称的 DNSLink 记录",
        toPath: "改用 /ipns/ 路径打开",
        toSubdomain: "改用站点子域打开",
        example: "打开示例站点 puremix.ethna.me",
        facts: "连接信息",
        ip: "访问 IP",
        region: "检测到的地区",
        regionValue: "中国大陆",
        network: "网络",
        requestId: "请求编号",
        footer: `${gatewayName} 为 ENS 与 IPNS 网站提供公共网关服务。`,
        kinds: {
            "invalid-address": {
                label: "地址格式错误",
                title: "这个地址无法识别",
                what: "支持 .eth 名称（含多级子域）、原生 IPNS 名称，以及 /ipns/ 路径。",
                edit: [true, "请在下方修改地址，再次打开。"],
                retry: [false, "请先修改地址，再试一次。"],
                later: [false, "等一会儿也无法解决地址格式问题。"],
            },
            "resolve-failed": {
                label: "名称解析失败",
                title: "没有找到这个名称的网站记录",
                what: "可能是拼写有误、未设置网站记录，或 IPNS 记录已过期。",
                edit: [true, "核对地址拼写后再试。"],
                retry: [true, "记录刚更新时可重试。"],
                later: [true, "等几分钟，待缓存刷新后再试。"],
            },
            "site-unreadable": {
                label: "站点暂不可读",
                title: "站点暂时读不出来",
                what: "地址有效，但存放文件的节点暂时离线或读取超时。",
                edit: [false, "地址本身没有问题。"],
                retry: [true, "立即重试或换个入口。"],
                later: [true, "节点恢复后即可打开。"],
            },
            "region-restricted": {
                label: "地区限制",
                title: "网关暂未对你所在的地区开放",
                what: "网关检测到你所用网络的出口位于中国大陆，暂时无法提供访问服务。",
                edit: [false, "更换地址同样受限。"],
                retry: [true, "切换其他网络后重试。"],
                later: [false, "这是地区限制，稍后重试也不会改变。"],
                note: "若地区识别有误，可将下方请求编号发给管理员核查。",
            },
        },
    },
    en: {
        lang: "en",
        home: "Home",
        attempt: "Address you requested",
        edit: "Edit address",
        retry: "Try again",
        later: "Come back later",
        useful: "Helps",
        useless: "Won’t help",
        retryNow: "Reload",
        editLabel: "Edit the address",
        open: "Open",
        placeholder: "puremix.eth",
        dnslink: "Inspect this name’s DNSLink record",
        toPath: "Open through the /ipns/ path",
        toSubdomain: "Open through the site subdomain",
        example: "Open the example puremix.ethna.me",
        facts: "Connection details",
        ip: "IP address",
        region: "Detected region",
        regionValue: "Mainland China",
        network: "Network",
        requestId: "Request ID",
        footer: `${gatewayName} provides public access to ENS and IPNS websites.`,
        kinds: {
            "invalid-address": {
                label: "Invalid address",
                title: "This address can’t be recognized",
                what: "Use a .eth name (including subdomains), a native IPNS name, or a /ipns/ path.",
                edit: [true, "Fix it below and reopen."],
                retry: [false, "Same address, same result."],
                later: [false, "Not a temporary issue."],
            },
            "resolve-failed": {
                label: "Name not resolved",
                title: "No website record was found for this name",
                what: "Check for typos, a missing contenthash, or an expired IPNS record.",
                edit: [true, "Check spelling below."],
                retry: [true, "Try again after an update."],
                later: [true, "Wait a few minutes for cache."],
            },
            "site-unreadable": {
                label: "Temporarily unreadable",
                title: "This site can’t be read right now",
                what: "The address is valid, but its IPFS nodes are unreachable or timed out.",
                edit: [false, "The address itself is fine."],
                retry: [true, "Retry now or switch routes."],
                later: [true, "Come back once nodes recover."],
            },
            "region-restricted": {
                label: "Region restricted",
                title: "This gateway isn’t available in your region yet",
                what: "Your network is identified as Mainland China, which isn’t served yet.",
                edit: [false, "Other addresses hit the same limit."],
                retry: [true, "Switch networks, then reload."],
                later: [false, "Not a temporary outage."],
                note: "If the region looks wrong, share the Request ID below with the administrator.",
            },
        },
    },
};

const errorCss = `
.err { padding-block: clamp(2rem, 6vw, 4.5rem) clamp(3rem, 7vw, 5rem); }
.err-status { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0.75rem; font: 500 0.92rem/1.4 var(--mono); }
.err-code { padding: 0.1rem 0.5rem; background: var(--ink); color: var(--paper); }
.err h1 {
    max-width: 20ch;
    margin-top: 1.1rem;
    font: 800 clamp(2.05rem, 5.6vw, 4.3rem)/1.04 var(--display);
    letter-spacing: -0.04em;
    text-wrap: balance;
}
:lang(zh-CN) .err h1 { line-height: 1.14; letter-spacing: -0.015em; }
.attempt { margin-top: clamp(1.75rem, 4vw, 2.5rem); padding-top: 0.85rem; border-top: 1px solid var(--hair); }
.attempt span { color: var(--soft); font: 500 0.82rem/1.4 var(--mono); }
.attempt code { display: block; margin-top: 0.3rem; font: 600 clamp(1.15rem, 3.4vw, 2rem)/1.25 var(--mono); letter-spacing: -0.02em; overflow-wrap: anywhere; }
.err-what { max-width: 44rem; margin-top: 1.25rem; font-size: 1.08rem; }
.opts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin-top: clamp(2rem, 5vw, 3rem); border-top: 1px solid var(--hair); }
.opt { padding: 1rem 1.5rem 0.25rem 0; }
.opt + .opt { padding-left: 1.5rem; border-left: 1px solid var(--hair); }
.opt.is-primary { background: var(--white); border-top: 3px solid var(--accent); padding: 1rem 1.25rem 1.25rem; }
.opt h2 { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 0.5rem; font: 700 1.05rem/1.4 var(--text); }
.opt p { margin-top: 0.45rem; font-size: 0.95rem; }
.opt.is-no { color: var(--soft); }
.opt .btn { margin-top: 1rem; }
.err-form { max-width: 46rem; margin-top: 2.25rem; }
.err-links { display: flex; flex-wrap: wrap; gap: 0.5rem 1.75rem; margin-top: 1.5rem; font-size: 0.95rem; }
.err-links a {
    text-decoration: underline;
    text-decoration-thickness: 1px;
    text-underline-offset: 0.2em;
    text-decoration-color: var(--hair);
}
.err-links a:hover { text-decoration-color: var(--accent); }
.note { max-width: 44rem; margin-top: 2rem; font-size: 0.95rem; }
.facts { max-width: 46rem; margin-top: 1rem; border-top: 1px solid var(--hair); }
.facts div { display: grid; grid-template-columns: 9rem minmax(0, 1fr); gap: 1rem; padding-block: 0.65rem; border-bottom: 1px solid var(--hair); }
.facts dt { color: var(--soft); font-size: 0.9rem; }
.facts dd { font: 500 0.92rem/1.5 var(--mono); overflow-wrap: anywhere; }
.foot { padding-block: 1.25rem 2rem; color: var(--soft); font-size: 0.88rem; }
@media (max-width: 46rem) {
    .opts { grid-template-columns: 1fr; }
    .opt, .opt + .opt { padding: 0.9rem 0; border-left: 0; }
    .opt.is-primary { padding: 1rem; }
    .opt + .opt { border-top: 1px solid var(--hair); }
    .opt .btn { width: 100%; }
    .facts div { grid-template-columns: 6.5rem minmax(0, 1fr); }
}`;

function langHref(url, code) {
    const next = new URL(url.href);
    next.searchParams.set("lang", code);
    return escapeHtml(`${next.pathname}${next.search}`);
}

function option(name, [ok, text], t, extra = "", primary = false) {
    return `<li class="opt${ok ? "" : " is-no"}${primary ? " is-primary" : ""}">
                <h2>${name}<span class="${ok ? "yes" : "no"}">${ok ? t.useful : t.useless}</span></h2>
                <p>${text}</p>${ok ? extra : ""}
            </li>`;
}

export function renderErrorPage(request, url, options) {
    const {
        kind = "site-unreadable",
        status = 502,
        target = "",
        prefill = "",
        ensNameForDnslink = "",
        alternateRouteUrl = "",
        alternateRouteKind = "",
        extraHeaders = {},
        defaultLang = "en",
    } = options;
    const language = languageFor(request, url, defaultLang);
    const t = copy[language];
    const k = t.kinds[kind] ?? t.kinds["site-unreadable"];

    if (!wantsHtml(request)) {
        return new Response(request.method === "HEAD" ? null : `${k.title}. ${k.what}\n`, {
            status,
            headers: {
                "Content-Type": "text/plain; charset=utf-8",
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
                ...extraHeaders,
            },
        });
    }

    const home = `${gatewayOrigin}/?lang=${language}`;
    const shown = target || url.hostname + url.pathname;

    const form = k.edit[0]
        ? `<form class="err-form" action="${gatewayOrigin}/" method="get">
            <input type="hidden" name="lang" value="${language}">
            <label class="field-label" for="retry-address">${t.editLabel}</label>
            <div class="field">
                <input id="retry-address" name="site" type="text" inputmode="url" maxlength="2048" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="${t.placeholder}" value="${escapeHtml(prefill)}" required>
                <button class="btn" type="submit">${t.open} <span aria-hidden="true">→</span></button>
            </div>
        </form>`
        : "";

    const links = [];
    if (alternateRouteUrl) {
        links.push(`<a href="${escapeHtml(alternateRouteUrl)}">${alternateRouteKind === "subdomain" ? t.toSubdomain : t.toPath}</a>`);
    }
    if (ensNameForDnslink) {
        const query = `https://dns.${gatewayDomain}/dns-query?name=_dnslink.${encodeURIComponent(ensNameForDnslink)}&type=TXT`;
        links.push(`<a href="${escapeHtml(query)}">${t.dnslink}</a>`);
    }
    if (kind === "invalid-address") {
        links.push(`<a href="https://puremix.${gatewayDomain}/">${t.example}</a>`);
    }

    let facts = "";
    if (kind === "region-restricted") {
        const ip = escapeHtml(request.headers.get("CF-Connecting-IP") || "—").replace(/:+/g, "$&<wbr>");
        const requestId = escapeHtml(request.headers.get("CF-Ray") || crypto.randomUUID());
        const { asn, asOrganization } = request.cf ?? {};
        const network = escapeHtml([asOrganization, asn && `AS${asn}`].filter(Boolean).join(" · ") || "—");
        facts = `<p class="note">${k.note}</p>
        <dl class="facts" aria-label="${t.facts}">
            <div><dt>${t.ip}</dt><dd>${ip}</dd></div>
            <div><dt>${t.region}</dt><dd>${t.regionValue}</dd></div>
            <div><dt>${t.network}</dt><dd>${network}</dd></div>
            <div><dt>${t.requestId}</dt><dd>${requestId}</dd></div>
        </dl>`;
    }

    const html = `<!doctype html>
<html lang="${t.lang}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#eeede7" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#141413" media="(prefers-color-scheme: dark)">
    <meta name="robots" content="noindex">
    <title>${status} · ${escapeHtml(k.title)} · ${gatewayName}</title>
    ${iconLinks(assetOrigin)}
    <style>${baseCss(assetOrigin + fontPath)}${errorCss}</style>
</head>
<body>
    <header class="bar">
        <div class="wrap bar-inner">
            ${brandHtml(home, assetOrigin)}
            <nav aria-label="${t.home}">
                <a href="${home}">${t.home}</a>
                ${langSwitchHtml(language, langHref(url, "zh"), langHref(url, "en"))}
            </nav>
        </div>
    </header>
    <main class="wrap err">
        <p class="err-status"><span class="err-code">${status}</span><span>${k.label}</span></p>
        <h1>${k.title}</h1>
        <div class="attempt"><span>${t.attempt}</span><code>${escapeHtml(shown)}</code></div>
        <p class="err-what">${k.what}</p>
        <ol class="opts">
            ${option(t.edit, k.edit, t, `<a class="btn btn-line" href="#retry-address">${t.editLabel} <span aria-hidden="true">↓</span></a>`, k.edit[0])}
            ${option(t.retry, k.retry, t, `<a class="btn btn-line" href="">${t.retryNow} <span aria-hidden="true">↻</span></a>`, !k.edit[0] && k.retry[0])}
            ${option(t.later, k.later, t, "", !k.edit[0] && !k.retry[0] && k.later[0])}
        </ol>
        ${form}
        ${links.length ? `<p class="err-links">${links.join("")}</p>` : ""}
        ${facts}
    </main>
    <footer class="foot"><div class="wrap">${t.footer}</div></footer>
</body>
</html>`;

    return new Response(request.method === "HEAD" ? null : html, {
        status,
        headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Content-Language": t.lang,
            "Cache-Control": "private, no-store",
            "Content-Security-Policy": `default-src 'none'; style-src 'unsafe-inline'; font-src ${assetOrigin}; img-src ${assetOrigin}; base-uri 'none'; frame-ancestors 'none'; form-action ${gatewayOrigin}`,
            "Referrer-Policy": "no-referrer",
            "X-Content-Type-Options": "nosniff",
            "Vary": "Accept-Language",
            ...extraHeaders,
        },
    });
}
