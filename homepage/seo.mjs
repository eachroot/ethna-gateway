import { escapeHtml, gatewayDomain, gatewayName, gatewayOrigin, shareImagePath } from "./theme.mjs";

const homeUrl = `${gatewayOrigin}/`;
const languages = {
    zh: { tag: "zh-Hans", url: `${homeUrl}?lang=zh`, locale: "zh_CN", imageAlt: "ethna.me 的锈橙色标识和 ENS 与 IPNS 公共网关字样" },
    en: { tag: "en", url: `${homeUrl}?lang=en`, locale: "en_US", imageAlt: "ethna.me emblem and ENS & IPNS public gateway title" },
};
const alternates = [...Object.values(languages), { tag: "x-default", url: homeUrl }];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${alternates.map(({ url }) => `    <url><loc>${url}</loc></url>`).join("\n")}
</urlset>
`;

export const crawlerResources = [
    ["/robots.txt", {
        body: `User-agent: *\nDisallow: /_api/\n\nSitemap: ${homeUrl}sitemap.xml\n`,
        type: "text/plain; charset=utf-8",
    }],
    ["/sitemap.xml", { body: sitemap, type: "application/xml; charset=utf-8" }],
];

export function indexMetadata(url, language, { title, description }) {
    const selected = url.searchParams.get("lang");
    const canonical = selected === "en" || selected === "zh" ? languages[selected].url : homeUrl;
    const { locale, imageAlt } = languages[language];
    const alternateLocale = languages[language === "zh" ? "en" : "zh"].locale;
    const image = gatewayOrigin + shareImagePath;
    const website = { "@context": "https://schema.org", "@type": "WebSite", name: gatewayName, alternateName: gatewayDomain, url: homeUrl };
    return `<link rel="canonical" href="${canonical}">
    ${alternates.map(({ tag, url }) => `<link rel="alternate" hreflang="${tag}" href="${url}">`).join("\n    ")}
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${gatewayName}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:title" content="${escapeHtml(title)}">
    <meta property="og:description" content="${escapeHtml(description)}">
    <meta property="og:locale" content="${locale}">
    <meta property="og:locale:alternate" content="${alternateLocale}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:type" content="image/png">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:image:alt" content="${escapeHtml(imageAlt)}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${escapeHtml(title)}">
    <meta name="twitter:description" content="${escapeHtml(description)}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${escapeHtml(imageAlt)}">
    <script type="application/ld+json">${JSON.stringify(website)}</script>`;
}
