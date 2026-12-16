import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import vm from "node:vm";
import { createHomepage, lookupDnslink, siteDestination } from "./home.mjs";
import { classifyGatewayError, renderErrorPage } from "./error-page.mjs";
import { routeIpnsPath } from "../ipns-route.mjs";
import { assetVersion, logoPath, shareImagePath } from "./theme.mjs";

const readBrand = (name) => readFileSync(new URL("./brand/" + name, import.meta.url));
const brand = {
    logo: readBrand("logo.svg").toString("utf8"),
    favicon: readBrand("favicon.png"),
    ico: readBrand("favicon.ico"),
    apple: readBrand("apple-touch-icon.png"),
    social: readBrand("social.png"),
};
const serve = createHomepage("body {}", "/* home */", new Uint8Array([1, 2, 3]), brand);
const ipns = "k51qzi5uqu5dibskauhaqkm0kc5esm5p4v5nu7xvy9zfjnybyqydc73qi5g16w";

function request(path, options) {
    const url = new URL(path, "https://ethna.me");
    return serve(new Request(url, options), url);
}

test("serves both localized homepages and accepts HEAD", async () => {
    const chinese = request("/", { headers: { "Accept-Language": "zh-CN,zh;q=0.9" } });
    assert.equal(chinese.status, 200);
    assert.equal(chinese.headers.get("Content-Language"), "zh-CN");
    const html = await chinese.text();
    assert.match(html, /ENS 与 IPNS 的<span class="h1-mark">去中心化<\/span>公共网关/);
    assert.match(html, /href="https:\/\/puremix\.ethna\.me\/"[^>]*>puremix\.ethna\.me<\/a>/);
    assert.match(html, /href="https:\/\/ethna\.me\/ipns\/puremix\.eth\/"[^>]*>ethna\.me\/ipns\/puremix\.eth<\/a>/);
    assert.match(html, /三种访问入口/);
    assert.match(html, new RegExp(`href="https://ethna\\.me/ipns/${ipns}/"`));

    const english = request("/?lang=en", { headers: { "Accept-Language": "zh" } });
    assert.equal(english.headers.get("Content-Language"), "en");
    const englishHtml = await english.text();
    assert.match(englishHtml, /Public gateway for <span class="h1-mark">ENS & IPNS<\/span> websites/);
    assert.match(englishHtml, /Three live routes/);
    assert.equal(request("/", { method: "HEAD" }).body, null);
});

test("converts ENS and IPNS addresses into gateway URLs", () => {
    const peerId = "12D3KooWGRYZ3y7s2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2";
    const inputs = [
        ["Puremix.ETH", "https://puremix.ethna.me/"],
        ["puremix.eth/post/?a=b#notes", "https://puremix.ethna.me/post/?a=b#notes"],
        ["kinpage.puremix.eth", "https://ethna.me/ipns/kinpage.puremix.eth/"],
        ["KinPage.Puremix.ETH/post/?a=b#notes", "https://ethna.me/ipns/kinpage.puremix.eth/post/?a=b#notes"],
        ["a.b.c.eth", "https://ethna.me/ipns/a.b.c.eth/"],
        ["/ipns/puremix.eth/", "https://ethna.me/ipns/puremix.eth/"],
        ["/ipns/kinpage.puremix.eth/", "https://ethna.me/ipns/kinpage.puremix.eth/"],
        ["https://ethna.me/ipns/puremix.eth/post/", "https://ethna.me/ipns/puremix.eth/post/"],
        ["https://ethna.me/ipns/kinpage.puremix.eth/post/", "https://ethna.me/ipns/kinpage.puremix.eth/post/"],
        ["ipns://kinpage.puremix.eth/post/", "https://ethna.me/ipns/kinpage.puremix.eth/post/"],
        [ipns, "https://ethna.me/ipns/" + ipns + "/"],
        [peerId, "https://ethna.me/ipns/" + peerId + "/"],
        ["ipns://" + ipns + "/post/", "https://ethna.me/ipns/" + ipns + "/post/"],
    ];
    for (const [input, destination] of inputs) {
        const response = request("/?site=" + encodeURIComponent(input));
        assert.equal(response.status, 303, input);
        assert.equal(response.headers.get("Location"), destination);
    }
});

test("shows a safe error instead of navigating to an invalid destination", async () => {
    const tooLongEns = `${"a".repeat(60)}.${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(60)}.eth`;
    for (const input of [
        "",
        "https://example.org/",
        "/ipns/puremix.eth/../..",
        "kinpage.puremix.eth/../..",
        ".eth",
        "a..eth",
        "-bad.eth",
        "bad-.eth",
        tooLongEns,
        '"><b>example</b>',
    ]) {
        const response = request("/?site=" + encodeURIComponent(input));
        assert.equal(response.status, 400, input);
        assert.equal(response.headers.get("Location"), null);
        const body = await response.text();
        assert.match(body, /aria-invalid="true"/);
        assert.match(body, /<meta name="robots" content="noindex">/);
        assert.doesNotMatch(body, /<b>example<\/b>/);
    }
});

test("serves only the homepage and its current assets", async () => {
    assert.equal(request("/ipns/puremix.eth/"), null);
    assert.equal(request("/_ethna/unknown.js"), null);
    assert.equal(request("/", { method: "POST" }).status, 405);
    assert.equal(request(`/_ethna/${assetVersion}/home.css`).headers.get("Content-Type"), "text/css; charset=utf-8");
    assert.equal(request(`/_ethna/${assetVersion}/home.js`).headers.get("Content-Type"), "text/javascript; charset=utf-8");
    const font = request(`/_ethna/${assetVersion}/bricolage.woff2`);
    assert.equal(font.headers.get("Content-Type"), "font/woff2");
    assert.equal(font.headers.get("Access-Control-Allow-Origin"), "*");
    assert.equal(font.headers.get("Cache-Control"), "public, max-age=31536000, immutable");
    assert.deepEqual(new Uint8Array(await font.arrayBuffer()), new Uint8Array([1, 2, 3]));
    assert.equal(request("/favicon.png").headers.get("Cache-Control"), "public, max-age=3600");
});

test("declares locale canonicals, a site name, and a public share image", async () => {
    for (const [path, canonical, ogLocale] of [
        ["/?utm_source=demo", "https://ethna.me/", "en_US"],
        ["/?lang=en", "https://ethna.me/?lang=en", "en_US"],
        ["/?lang=zh&utm_source=demo", "https://ethna.me/?lang=zh", "zh_CN"],
    ]) {
        const html = await request(path).text();
        assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
        assert.ok(html.includes(`<meta property="og:locale" content="${ogLocale}">`));
        assert.ok(html.includes(`<meta property="og:image" content="https://ethna.me${shareImagePath}">`));
        assert.ok(html.includes(`<img src="${logoPath}"`));
        assert.match(html, /rel="alternate" hreflang="zh-Hans" href="https:\/\/ethna\.me\/\?lang=zh"/);
        assert.match(html, /rel="alternate" hreflang="en" href="https:\/\/ethna\.me\/\?lang=en"/);
        assert.match(html, /rel="alternate" hreflang="x-default" href="https:\/\/ethna\.me\/"/);
        const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1]);
        assert.equal(schema["@type"], "WebSite");
        assert.equal(schema.name, "Ethna Gateway");
        assert.equal(schema.alternateName, "ethna.me");
        assert.equal(schema.url, "https://ethna.me/");
        assert.match(html, /<title>Ethna Gateway · /);
        assert.ok(html.includes(`<meta property="og:site_name" content="Ethna Gateway">`));
        assert.match(html, /Ethna DNS/);
        assert.ok(html.includes(`<a href="https://github.com/eachroot">EachRoot`));
    }
});

test("serves the crawler resources and real icon and share assets", async () => {
    const robots = request("/robots.txt");
    assert.equal(robots.status, 200);
    assert.match(await robots.text(), /^Sitemap: https:\/\/ethna\.me\/sitemap\.xml$/m);
    const sitemap = request("/sitemap.xml");
    assert.match(sitemap.headers.get("Content-Type"), /^application\/xml/);
    const entries = Array.from((await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g), (m) => m[1]);
    assert.deepEqual(entries.sort(), ["https://ethna.me/", "https://ethna.me/?lang=en", "https://ethna.me/?lang=zh"]);
    assert.equal(request("/sitemap.xml", { method: "HEAD" }).body, null);
    for (const [path, content, mime] of [
        ["/favicon.png", brand.favicon, "image/png"],
        ["/favicon.ico", brand.ico, "image/x-icon"],
        ["/apple-touch-icon.png", brand.apple, "image/png"],
        [shareImagePath, brand.social, "image/png"],
    ]) {
        const res = request(path);
        assert.equal(res.headers.get("Content-Type"), mime);
        assert.deepEqual(Buffer.from(await res.arrayBuffer()), content);
    }
    const logo = request(logoPath);
    assert.equal(logo.headers.get("Content-Type"), "image/svg+xml");
    assert.equal(await logo.text(), brand.logo);
});

test("renders unified error pages for all four failure states in zh and en", async () => {
    const cases = [
        ["invalid-address", 400, /这个地址无法识别/, /This address can’t be recognized/],
        ["resolve-failed", 404, /没有找到这个名称的网站记录/, /No website record was found/],
        ["site-unreadable", 502, /站点暂时读不出来/, /This site can’t be read right now/],
        ["region-restricted", 403, /网关暂未对你所在的地区开放/, /This gateway isn’t available in your region yet/],
    ];
    for (const [kind, status, zhPattern, enPattern] of cases) {
        const url = new URL("https://ethna.me/ipns/bad.eth/");
        const zhRes = renderErrorPage(
            new Request(url, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
            url,
            { kind, status, target: "bad.eth", prefill: "bad.eth" },
        );
        assert.equal(zhRes.status, status);
        assert.equal(zhRes.headers.get("Content-Language"), "zh-CN");
        const zhBody = await zhRes.text();
        assert.match(zhBody, zhPattern);
        assert.match(zhBody, /rel="icon" href="https:\/\/ethna\.me\/favicon\.png"/);

        const enUrl = new URL("https://ethna.me/ipns/bad.eth/?lang=en");
        const enRes = renderErrorPage(
            new Request(enUrl, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
            enUrl,
            { kind, status, target: "bad.eth", prefill: "bad.eth" },
        );
        assert.equal(enRes.headers.get("Content-Language"), "en");
        const enBody = await enRes.text();
        assert.match(enBody, enPattern);
    }
});

test("keeps a successful root IPNS mirror accessible with a noindex header", async (t) => {
    t.mock.method(globalThis, "fetch", async () => new Response("published file", {
        headers: { "Content-Type": "text/plain; charset=utf-8" },
    }));
    const url = new URL("https://ethna.me/ipns/puremix.eth/file.txt");
    const response = await routeIpnsPath(new Request(url), url, "test-token");
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("X-Robots-Tag"), "noindex");
    assert.equal(await response.text(), "published file");
});

test("classifies upstream gateway errors and returns unified HTML from routeIpnsPath", async () => {
    assert.equal(classifyGatewayError(500, "failed to resolve /ipns/missing.eth: no link named"), "resolve-failed");
    assert.equal(classifyGatewayError(400, "invalid path /ipns/!!!"), "invalid-address");
    assert.equal(classifyGatewayError(504, "gateway timeout"), "site-unreadable");

    const badUrl = new URL("https://ethna.me/ipns/bad!name/");
    const badRes = await routeIpnsPath(
        new Request(badUrl, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
        badUrl,
        "test-token",
    );
    assert.equal(badRes.status, 400);
    assert.match(await badRes.text(), /这个地址无法识别/);

    const plainRes = await routeIpnsPath(
        new Request(badUrl, { headers: { Accept: "application/json", "Accept-Language": "zh-CN" } }),
        badUrl,
        "test-token",
    );
    assert.equal(plainRes.status, 400);
    assert.match(plainRes.headers.get("Content-Type"), /^text\/plain/);
});

test("routes multi-level ENS names through the root origin with X-Ethna-Ens-Name", async (t) => {
    const calls = [];
    t.mock.method(globalThis, "fetch", async (target, init) => {
        calls.push({ url: target.href, method: init.method, headers: init.headers });
        if (target.pathname === "/redirect") {
            return new Response(null, { status: 301, headers: { Location: "/posts/1/" } });
        }
        return new Response("kinpage ok", {
            headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
    });

    const url = new URL("https://ethna.me/ipns/KinPage.Puremix.ETH/posts/1/?v=2");
    const response = await routeIpnsPath(new Request(url), url, "test-token");
    assert.equal(response.status, 200);
    assert.equal(await response.text(), "kinpage ok");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, "https://ethna.me/posts/1/?v=2");
    assert.equal(calls[0].headers.get("X-Ethna-Origin-Token"), "test-token");
    assert.equal(calls[0].headers.get("X-Ethna-Ens-Name"), "kinpage.puremix.eth");
    assert.equal(calls[0].headers.get("X-Ethna-Ipns-Name"), null);

    const redirectUrl = new URL("https://ethna.me/ipns/kinpage.puremix.eth/redirect");
    const redirectRes = await routeIpnsPath(new Request(redirectUrl), redirectUrl, "test-token");
    assert.equal(redirectRes.status, 301);
    assert.equal(redirectRes.headers.get("Location"), "https://ethna.me/ipns/kinpage.puremix.eth/posts/1/");
});

test("routes canonical and non-canonical native IPNS addresses", async (t) => {
    const calls = [];
    t.mock.method(globalThis, "fetch", async (target, init) => {
        calls.push({ url: target.href, method: init.method, headers: new Headers(init.headers) });
        if (init.method === "HEAD" && target.pathname.startsWith("/ipns/")) {
            return new Response(null, {
                status: 301,
                headers: { Location: `https://${ipns}.ipns.localhost/` },
            });
        }
        return new Response("native ipns ok", {
            headers: { "Content-Type": "text/plain; charset=utf-8" },
        });
    });

    const directUrl = new URL(`https://ethna.me/ipns/${ipns}/index.txt`);
    const directRes = await routeIpnsPath(new Request(directUrl), directUrl, "test-token");
    assert.equal(directRes.status, 200);
    assert.equal(await directRes.text(), "native ipns ok");
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url, `https://${ipns}.ethna.me/index.txt`);
    assert.equal(calls[0].headers.get("X-Ethna-Ipns-Name"), ipns);
    assert.equal(calls[0].headers.get("X-Ethna-Ens-Name"), null);

    calls.length = 0;
    const peerId = "12D3KooWGRYZ3y7s2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2";
    const peerUrl = new URL(`https://ethna.me/ipns/${peerId}/docs/`);
    const peerRes = await routeIpnsPath(new Request(peerUrl), peerUrl, "test-token");
    assert.equal(peerRes.status, 200);
    assert.equal(await peerRes.text(), "native ipns ok");
    assert.equal(calls.length, 2);
    assert.equal(calls[0].method, "HEAD");
    assert.equal(calls[0].url, `https://ethna.me/ipns/${peerId}/`);
    assert.equal(calls[1].url, `https://${ipns}.ethna.me/docs/`);
    assert.equal(calls[1].headers.get("X-Ethna-Ipns-Name"), ipns);
});

test("validates inline DNSLink lookup requests safely including multi-level ENS", async (t) => {
    const badNameUrl = new URL("https://ethna.me/_api/dnslink?name=example.com");
    const badName = await lookupDnslink(new Request(badNameUrl), badNameUrl, "token");
    assert.equal(badName.status, 400);

    const postUrl = new URL("https://ethna.me/_api/dnslink?name=puremix.eth");
    const postRes = await lookupDnslink(new Request(postUrl, { method: "POST" }), postUrl, "token");
    assert.equal(postRes.status, 405);

    let queried = "";
    t.mock.method(globalThis, "fetch", async (target) => {
        queried = String(target);
        return new Response(JSON.stringify({
            Status: 0,
            Answer: [{ type: 16, TTL: 300, data: `"dnslink=/ipns/${ipns}"` }],
        }), { headers: { "Content-Type": "application/dns-json" } });
    });
    const subUrl = new URL("https://ethna.me/_api/dnslink?name=kinpage.puremix.eth");
    const subRes = await lookupDnslink(new Request(subUrl), subUrl, "token");
    assert.equal(subRes.status, 200);
    assert.match(queried, /name=_dnslink\.kinpage\.puremix\.eth&type=TXT/);
    const payload = await subRes.json();
    assert.equal(payload.ok, true);
    assert.equal(payload.name, "kinpage.puremix.eth");
    assert.equal(payload.record, `dnslink=/ipns/${ipns}`);
});

test("keeps frontend destination() and backend siteDestination() validation in parity", () => {
    const script = readFileSync(new URL("./home.js", import.meta.url), "utf8");
    const sandbox = {
        matchMedia: () => ({ matches: false, addEventListener: () => {} }),
        document: {
            querySelector: () => null,
            querySelectorAll: () => [],
            getElementById: () => null,
            documentElement: { classList: { add: () => {} } },
        },
        window: {},
    };
    vm.runInNewContext(script, sandbox);
    const peerId = "12D3KooWGRYZ3y7s2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2kL9y2";
    const cases = [
        "puremix.eth",
        "Puremix.ETH/post/?a=b#notes",
        "kinpage.puremix.eth",
        "a.b.c.eth/docs/",
        "/ipns/puremix.eth/",
        "https://ethna.me/ipns/kinpage.puremix.eth/post/",
        "ipns://kinpage.puremix.eth/post/",
        ipns,
        peerId,
        `ipns://${ipns}/post/`,
        "",
        "https://example.org/",
        "puremix.eth/../..",
        "/ipns/puremix.eth/../..",
        "kinpage.puremix.eth/../..",
        ".eth",
        "a..eth",
        "-bad.eth",
        "bad-.eth",
        `${"a".repeat(60)}.${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(60)}.eth`,
        '"><b>example</b>',
    ];
    for (const input of cases) {
        const backend = siteDestination(input)?.href ?? null;
        const frontend = sandbox.destination(input)?.href ?? null;
        assert.equal(frontend, backend, `parity mismatch for ${JSON.stringify(input)}`);
    }
});

test("includes accessibility, preload, and error primary-action details", async () => {
    const zhHtml = await request("/?lang=zh").text();
    const enHtml = await request("/?lang=en").text();
    assert.doesNotMatch(zhHtml, /rel="preload"[^>]*bricolage\.woff2/);
    assert.match(enHtml, /rel="preload"[^>]*bricolage\.woff2/);
    assert.match(zhHtml, /class="viz viz-sequence/);
    assert.match(zhHtml, /data-preview-live/);
    assert.doesNotMatch(zhHtml, /data-preview[^>]*aria-live/);

    const errUrl = new URL("https://ethna.me/ipns/bad.eth/");
    const errHtml = await renderErrorPage(
        new Request(errUrl, { headers: { Accept: "text/html", "Accept-Language": "zh-CN" } }),
        errUrl,
        { kind: "site-unreadable", status: 502, target: "bad.eth", prefill: "bad.eth" },
    ).text();
    assert.match(errHtml, /class="opt is-primary"/);
});

test("DNSLink placeholder is text in both languages", async () => {
    for (const lang of ["en", "zh"]) {
        const html = await request("/?lang=" + lang).text();
        assert.match(html, /_dnslink\.&lt;name&gt;/);
        assert.doesNotMatch(html, /_dnslink\.<name>/i);
    }
});
