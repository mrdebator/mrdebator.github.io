import fs from "fs"
import path from "path"
import { getAllPostsMeta, getPostBySlug } from "../lib/compendium"

export const SITE_URL = "https://anshc.me"
export const INDEXNOW_KEY = "a9c4e7f1b82d46e095c3a1d7f8e2046b"
export const WEBSUB_HUB_URL = "https://pubsubhubbub.appspot.com/"
const PUBLIC_DIR = path.join(process.cwd(), "public")

/**
 * Rewrites root-relative href="/..." and src="/..." attributes inside RSS HTML
 * to absolute https://anshc.me/... URLs so standalone RSS readers resolve internal links.
 */
export function absolutizeFeedHtml(html: string, siteUrl: string = SITE_URL): string {
    return html.replace(
        /\b(href|src)=(["'])\/(?!\/)([^"']*)\2/gi,
        (_match, attr: string, quote: string, relPath: string) =>
            `${attr}=${quote}${siteUrl}/${relPath}${quote}`
    )
}

const STATIC_ROUTES = [
    "/",
    "/experience/",
    "/research/",
    "/projects/",
    "/service/",
    "/compendium/",
    "/labs/maple-tree-visualizer/",
    "/labs/ics-ontology-research/",
]

function escapeXml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

function toIsoDate(raw: string): string {
    const parsed = new Date(raw.replace(" ", "T"))
    if (Number.isNaN(parsed.getTime())) {
        return new Date().toISOString().split("T")[0]
    }
    return parsed.toISOString().split("T")[0]
}

function toRfc2822(raw: string): string {
    const parsed = new Date(raw.replace(" ", "T"))
    if (Number.isNaN(parsed.getTime())) {
        return new Date().toUTCString()
    }
    return parsed.toUTCString()
}

async function main() {
    const publishedMeta = getAllPostsMeta().filter((p) => !p.draft)
    const publishedPosts = (
        await Promise.all(publishedMeta.map((m) => getPostBySlug(m.slug)))
    ).filter((p): p is NonNullable<typeof p> => p !== null)

    const todayIso = new Date().toISOString().split("T")[0]

    // 1. public/robots.txt
    const robotsTxt = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
    fs.writeFileSync(path.join(PUBLIC_DIR, "robots.txt"), robotsTxt, "utf-8")

    // 2. public/sitemap.xml
    const urlEntries = [
        ...STATIC_ROUTES.map(
            (route) =>
                `  <url>\n    <loc>${SITE_URL}${route}</loc>\n    <lastmod>${todayIso}</lastmod>\n  </url>`
        ),
        ...publishedPosts.map(
            (post) =>
                `  <url>\n    <loc>${SITE_URL}/compendium/${escapeXml(post.slug)}/</loc>\n    <lastmod>${toIsoDate(post.created)}</lastmod>\n  </url>`
        ),
    ]

    const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries.join("\n")}\n</urlset>\n`
    fs.writeFileSync(path.join(PUBLIC_DIR, "sitemap.xml"), sitemapXml, "utf-8")

    // 3. public/feed.xml (Full-Text RSS 2.0)
    const lastBuildDate =
        publishedPosts.length > 0
            ? toRfc2822(publishedPosts[0].created)
            : new Date().toUTCString()

    const rssItems = publishedPosts.map((post) => {
        const link = `${SITE_URL}/compendium/${post.slug}/`
        const categories = post.domains
            .map((d) => `      <category>${escapeXml(d.name)}</category>`)
            .join("\n")
        const safeHtml = absolutizeFeedHtml(post.contentHtml).replace(/]]>/g, "]]]]><![CDATA[>")
        return [
            "    <item>",
            `      <title>${escapeXml(post.title)}</title>`,
            `      <link>${escapeXml(link)}</link>`,
            `      <guid isPermaLink="true">${escapeXml(link)}</guid>`,
            `      <pubDate>${toRfc2822(post.created)}</pubDate>`,
            `      <description>${escapeXml(post.excerpt)}</description>`,
            categories,
            `      <content:encoded><![CDATA[${safeHtml}]]></content:encoded>`,
            "    </item>",
        ]
            .filter(Boolean)
            .join("\n")
    })

    const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Ansh Chandnani — Compendium</title>
    <link>${SITE_URL}/compendium/</link>
    <description>Technical notes on OS internals, offensive security, kernel telemetry, and systems architecture.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${SITE_URL}/feed.xml" rel="self" type="application/rss+xml" />
    <atom:link href="${WEBSUB_HUB_URL}" rel="hub" />
${rssItems.join("\n")}
  </channel>
</rss>
`
    fs.writeFileSync(path.join(PUBLIC_DIR, "feed.xml"), feedXml, "utf-8")

    // 4. public/<INDEXNOW_KEY>.txt (Public IndexNow domain verification file)
    fs.writeFileSync(path.join(PUBLIC_DIR, `${INDEXNOW_KEY}.txt`), `${INDEXNOW_KEY}\n`, "utf-8")

    console.log(
        `✓ Generated public/robots.txt, public/sitemap.xml (${urlEntries.length} URLs), public/feed.xml (${publishedPosts.length} full-text items), and public/${INDEXNOW_KEY}.txt`
    )
}

if (process.argv[1] && process.argv[1].endsWith("generate-feeds.ts")) {
    main().catch((err) => {
        console.error("Failed to generate feeds:", err)
        process.exit(1)
    })
}
