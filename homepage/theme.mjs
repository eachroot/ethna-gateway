export const gatewayName = "Ethna Gateway";
export const gatewayDomain = "ethna.me";
export const gatewayOrigin = `https://${gatewayDomain}`;
export const assetVersion = "v31";
export const fontPath = `/_ethna/${assetVersion}/bricolage.woff2`;
export const logoPath = `/_ethna/${assetVersion}/logo.svg`;
export const shareImagePath = `/_ethna/${assetVersion}/social.png`;
export const faviconPath = "/favicon.png";
export const faviconIcoPath = "/favicon.ico";
export const appleTouchIconPath = "/apple-touch-icon.png";

export function escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value ?? "").replace(/[&<>"']/g, (character) => entities[character]);
}

export function languageFor(request, url, fallback = "en") {
    const selected = url?.searchParams?.get("lang");
    if (selected === "en" || selected === "zh") {
        return selected;
    }
    const header = request?.headers?.get("Accept-Language")?.trim() ?? "";
    if (/^zh(?:\b|-)/i.test(header)) {
        return "zh";
    }
    return header ? "en" : fallback;
}

export function brandHtml(href, assetOrigin = "") {
    return `<a class="mark" href="${href}"><img src="${assetOrigin}${logoPath}" width="276" height="64" alt="ethna.me"></a>`;
}

export function iconLinks(assetOrigin = "") {
    return `<link rel="icon" href="${assetOrigin}${faviconPath}" type="image/png" sizes="96x96">
    <link rel="icon" href="${assetOrigin}${faviconIcoPath}" type="image/x-icon" sizes="16x16 32x32 48x48">
    <link rel="apple-touch-icon" href="${assetOrigin}${appleTouchIconPath}" sizes="180x180">`;
}

export function langSwitchHtml(language, zhHref, enHref) {
    const current = (code) => (language === code ? ' aria-current="true"' : "");
    return `<span class="lang"><a lang="zh-CN" href="${zhHref}"${current("zh")}>中</a><span aria-hidden="true">/</span><a lang="en" href="${enHref}"${current("en")}>EN</a></span>`;
}

export function baseCss(fontUrl) {
    return `@font-face {
    font-family: "Bricolage Grotesque";
    src: url("${fontUrl}") format("woff2");
    font-weight: 400 800;
    font-display: swap;
}
:root {
    color-scheme: light dark;
    --paper: #eeede7;
    --paper-2: #e3e1d7;
    --white: #fbfaf6;
    --ink: #121211;
    --soft: #57564f;
    --hair: rgba(18, 18, 17, 0.17);
    --accent: #c84b24;
    --accent-deep: #9e3716;
    --alert: #a62614;
    --display: "Bricolage Grotesque", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
    --text: "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Segoe UI", system-ui, sans-serif;
    --mono: "Cascadia Mono", "SF Mono", ui-monospace, Menlo, Consolas, monospace;
}
@media (prefers-color-scheme: dark) {
    :root {
        --paper: #141413;
        --paper-2: #1c1c1a;
        --white: #1e1e1c;
        --ink: #ecebe4;
        --soft: #a3a198;
        --hair: rgba(236, 235, 228, 0.16);
        --accent: #e86a42;
        --accent-deep: #f0835f;
        --alert: #f26c5a;
    }
    .mark img { filter: invert(0.92) hue-rotate(180deg); }
}
*, *::before, *::after { box-sizing: border-box; }
[hidden] { display: none !important; }
html { -webkit-text-size-adjust: 100%; }
body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font: 1rem/1.62 var(--text);
    -webkit-font-smoothing: antialiased;
}
h1, h2, h3, p, ol, ul, dl, dd, figure { margin: 0; }
ol, ul { padding: 0; list-style: none; }
a { color: inherit; text-decoration: none; }
a:hover { color: var(--accent); }
button, input { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
code { font-family: var(--mono); }
.wrap { width: min(76rem, 100% - 3rem); margin-inline: auto; }
.sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.bar-inner {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
    min-height: 3.5rem;
}
.mark {
    display: inline-flex;
    align-items: center;
    flex: none;
    text-decoration: none;
}
.mark img {
    display: block;
    width: auto;
    height: 2rem;
}
.bar nav { display: flex; align-items: center; gap: clamp(1rem, 2.4vw, 2rem); font-size: 0.92rem; }
.bar nav > a { text-decoration: none; }
.lang { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--soft); font: 500 0.88rem/1 var(--mono); }
.lang a { display: inline-flex; align-items: center; min-height: 2.25rem; padding-inline: 0.15rem; text-decoration: none; }
.lang a[aria-current] { color: var(--ink); font-weight: 700; }

.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 0.6rem;
    min-height: 3rem;
    padding: 0 1.4rem;
    border: 0;
    border-radius: 0;
    background: var(--ink);
    color: var(--paper);
    font-weight: 650;
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 120ms linear;
}
.btn:hover { background: var(--accent); color: var(--white); }
.btn-line { background: transparent; color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
.btn-line:hover { background: var(--ink); color: var(--paper); }

.field {
    display: flex;
    align-items: stretch;
    border: 2px solid var(--ink);
    background: var(--white);
    transition: border-color 140ms ease, box-shadow 140ms ease;
}
.field:focus-within {
    outline: none;
    border-color: var(--accent-deep);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-deep) 18%, transparent);
}
.field:has(:focus-visible) {
    outline: 2px solid var(--accent-deep);
    outline-offset: 3px;
}
.field.is-invalid { border-color: var(--alert); }
.field.is-invalid:focus-within {
    border-color: var(--alert);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--alert) 20%, transparent);
}
.field.is-invalid:has(:focus-visible) { outline-color: var(--alert); }
.field input {
    flex: 1;
    min-width: 0;
    padding: 0.85rem 1rem;
    border: 0;
    border-radius: 0;
    background: transparent;
    font: 500 1.12rem/1.3 var(--mono);
}
.field input:focus { outline: none; }
.field input::placeholder { color: var(--soft); opacity: 0.72; }
.field .btn { min-height: auto; padding-inline: 1.6rem; }
.field-label { display: block; margin-bottom: 0.5rem; font: 500 0.82rem/1.4 var(--mono); }

.yes, .no { font: 500 0.82rem/1.4 var(--mono); white-space: nowrap; }
.yes::before {
    content: "✓ ";
    color: var(--ink);
    font-weight: 700;
}
.no { color: var(--soft); }
.no::before { content: "— "; }

@media (max-width: 34rem) {
    .wrap { width: calc(100% - 2rem); }
    .field { flex-direction: column; }
    .field .btn { min-height: 3rem; }
}`;
}
