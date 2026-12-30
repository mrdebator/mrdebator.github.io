import fs from "fs"
import { getAllPostsMeta, type CompendiumPostMeta } from "../lib/compendium"
import type { DomainMeta } from "../lib/domains"
import { INDEXNOW_KEY, SITE_URL, WEBSUB_HUB_URL } from "./generate-feeds"

const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow"
const WAYBACK_SAVE_PREFIX = "https://web.archive.org/save/"
const HN_MAX_TITLE_LENGTH = 80

export interface DeliveryResult {
    channel: string
    target: string
    status: "sent" | "dry-run" | "skipped" | "failed"
    detail: string
}

const DOMAIN_TO_LOBSTERS_TAGS: Record<string, string[]> = {
    "os-internals": ["linux", "osdev"],
    "ethical-hacking": ["security", "reversing"],
    networks: ["networking", "security"],
    cryptography: ["crypto", "security"],
    "software-engineering": ["programming"],
    "hardware-embedded": ["hardware", "security"],
    "web-apps": ["web", "security"],
    "cloud-native": ["devops", "linux"],
    sysadmin: ["devops", "linux"],
    auth: ["security"],
    mobile: ["mobile", "security"],
    "ai-ml": ["ai"],
    "tools-technologies": ["devops"],
    leadership: ["practices"],
}

export function getCanonicalPostUrl(slug: string, siteUrl: string = SITE_URL): string {
    return `${siteUrl}/compendium/${slug}/`
}

/**
 * Extracts item <guid> URLs (falling back to item <link>) from an RSS 2.0 feed.xml string.
 */
export function extractFeedUrls(feedXml: string): Set<string> {
    const urls = new Set<string>()
    const itemRegex = /<item>([\s\S]*?)<\/item>/gi
    let itemMatch: RegExpExecArray | null

    while ((itemMatch = itemRegex.exec(feedXml)) !== null) {
        const block = itemMatch[1]
        const guidMatch = block.match(/<guid[^>]*>([^<]+)<\/guid>/i)
        const linkMatch = block.match(/<link>([^<]+)<\/link>/i)
        const rawUrl = (guidMatch?.[1] || linkMatch?.[1] || "").trim()
        if (rawUrl) {
            urls.add(rawUrl.replace(/\/+$/, "") + "/")
        }
    }

    return urls
}

/**
 * Detects newly published non-draft Compendium posts relative to a baseline set of live feed URLs.
 * Fails closed when baselineUrls is null (e.g., unreadable baseline) unless explicitSlug is provided.
 */
export function detectNewlyPublishedPosts(
    currentPosts: CompendiumPostMeta[],
    baselineUrls: Set<string> | null,
    explicitSlug?: string
): CompendiumPostMeta[] {
    const published = currentPosts.filter((p) => !p.draft)

    if (explicitSlug && explicitSlug.trim().length > 0) {
        const wanted = explicitSlug.trim().toLowerCase()
        return published.filter((p) => p.slug.toLowerCase() === wanted)
    }

    if (baselineUrls === null) {
        return []
    }

    return published.filter((post) => {
        const canonical = getCanonicalPostUrl(post.slug)
        return !baselineUrls.has(canonical)
    })
}

export function mapDomainsToLobstersTags(domains: DomainMeta[]): string[] {
    const tags: string[] = []
    for (const domain of domains) {
        const mapped = DOMAIN_TO_LOBSTERS_TAGS[domain.id] || []
        for (const tag of mapped) {
            if (!tags.includes(tag)) {
                tags.push(tag)
            }
            if (tags.length >= 3) return tags
        }
    }
    return tags.length > 0 ? tags : ["security"]
}

export function buildIndexNowPayload(
    posts: CompendiumPostMeta[],
    key: string = INDEXNOW_KEY,
    siteUrl: string = SITE_URL
) {
    const host = new URL(siteUrl).host
    const urlSet = new Set<string>()
    for (const post of posts) {
        urlSet.add(getCanonicalPostUrl(post.slug, siteUrl))
    }
    urlSet.add(`${siteUrl}/compendium/`)
    urlSet.add(`${siteUrl}/sitemap.xml`)
    urlSet.add(`${siteUrl}/feed.xml`)

    return {
        host,
        key,
        keyLocation: `${siteUrl}/${key}.txt`,
        urlList: Array.from(urlSet),
    }
}

export function buildHnSubmissionTitle(title: string): {
    title: string
    truncated: boolean
} {
    if (title.length <= HN_MAX_TITLE_LENGTH) {
        return { title, truncated: false }
    }
    return {
        title: `${title.slice(0, HN_MAX_TITLE_LENGTH - 1).trimEnd()}…`,
        truncated: true,
    }
}

export function renderDistributionBriefMarkdown(
    posts: CompendiumPostMeta[],
    deliveries: DeliveryResult[],
    siteUrl: string = SITE_URL
): string {
    const lines: string[] = []
    lines.push("## Compendium Post-Publication Distribution Brief")
    lines.push("")

    if (posts.length === 0) {
        lines.push("No newly published Compendium posts detected.")
        return lines.join("\n") + "\n"
    }

    lines.push("### Automated Delivery Status")
    lines.push("")
    lines.push("| Channel | Target | Status | Details |")
    lines.push("| :--- | :--- | :--- | :--- |")
    for (const d of deliveries) {
        const icon =
            d.status === "sent"
                ? "✅ sent"
                : d.status === "dry-run"
                  ? "🧪 dry-run"
                  : d.status === "skipped"
                    ? "↷ skipped"
                    : "⚠️ failed"
        lines.push(`| ${d.channel} | ${d.target} | ${icon} | ${d.detail} |`)
    }
    lines.push("")

    lines.push("### Human-Only Meritocratic Submission Kit")
    lines.push(
        "> Venues below explicitly prohibit automated bot posting. Use the pre-filled 1-click links and factual blurb below."
    )
    lines.push("")

    for (const post of posts) {
        const canonicalUrl = getCanonicalPostUrl(post.slug, siteUrl)
        const lobstersTags = mapDomainsToLobstersTags(post.domains)
        const hnTitleInfo = buildHnSubmissionTitle(post.title)

        const lobstersUrl = `https://lobste.rs/stories/new?url=${encodeURIComponent(canonicalUrl)}&title=${encodeURIComponent(post.title)}`
        const hnUrl = `https://news.ycombinator.com/submitlink?u=${encodeURIComponent(canonicalUrl)}&t=${encodeURIComponent(hnTitleInfo.title)}`
        const netsecUrl = `https://www.reddit.com/r/netsec/submit?url=${encodeURIComponent(canonicalUrl)}&title=${encodeURIComponent(post.title)}`

        lines.push(`#### ${post.title}`)
        lines.push(`- **Canonical URL:** ${canonicalUrl}`)
        lines.push(`- **Published Date:** ${post.formattedDate} · ${post.readingTimeMinutes} min read`)
        lines.push(
            `- **Lobste.rs:** [Submit to Lobste.rs](${lobstersUrl}) · Suggested tags: \`${lobstersTags.join("`, `")}\` *(check "Author is story submitter")*`
        )
        lines.push(
            `- **Hacker News:** [Submit to HN](${hnUrl})${hnTitleInfo.truncated ? ` *(trimmed to ${HN_MAX_TITLE_LENGTH} chars — original was ${post.title.length})*` : ""}`
        )
        lines.push(`- **r/netsec:** [Submit to r/netsec](${netsecUrl})`)
        lines.push("")
        lines.push("**Newsletter / Curator Tip Blurb (tl;dr sec, This Week in Security):**")
        lines.push("```text")
        lines.push(`Title: ${post.title}`)
        lines.push(`URL: ${canonicalUrl}`)
        lines.push(`Summary: ${post.excerpt}`)
        lines.push("```")
        lines.push("")
    }

    return lines.join("\n")
}

async function fetchWithTimeout(
    url: string,
    init: RequestInit = {},
    timeoutMs: number = 10000
): Promise<Response> {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
        return await fetch(url, { ...init, signal: controller.signal })
    } finally {
        clearTimeout(timer)
    }
}

async function waitForLiveUrls(
    posts: CompendiumPostMeta[],
    maxAttempts: number = 6,
    delayMs: number = 5000
): Promise<void> {
    for (const post of posts) {
        const url = getCanonicalPostUrl(post.slug)
        let ready = false
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
            try {
                const res = await fetchWithTimeout(url, { method: "HEAD" }, 8000)
                if (res.ok) {
                    ready = true
                    break
                }
            } catch {
                // Retry until CDN finishes propagating
            }
            if (attempt < maxAttempts) {
                await new Promise((r) => setTimeout(r, delayMs))
            }
        }
        if (!ready) {
            console.warn(`Warning: ${url} did not return HTTP 200 within readiness window; proceeding anyway.`)
        }
    }
}

async function pingWebSub(dryRun: boolean): Promise<DeliveryResult> {
    const feedUrl = `${SITE_URL}/feed.xml`
    if (dryRun) {
        return {
            channel: "WebSub (RSS Push)",
            target: WEBSUB_HUB_URL,
            status: "dry-run",
            detail: `Would POST hub.mode=publish&hub.url=${feedUrl}`,
        }
    }
    try {
        const body = new URLSearchParams({
            "hub.mode": "publish",
            "hub.url": feedUrl,
        })
        const res = await fetchWithTimeout(
            WEBSUB_HUB_URL,
            {
                method: "POST",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: body.toString(),
            },
            10000
        )
        return {
            channel: "WebSub (RSS Push)",
            target: WEBSUB_HUB_URL,
            status: res.ok ? "sent" : "failed",
            detail: `HTTP ${res.status}`,
        }
    } catch (err) {
        return {
            channel: "WebSub (RSS Push)",
            target: WEBSUB_HUB_URL,
            status: "failed",
            detail: err instanceof Error ? err.message : String(err),
        }
    }
}

async function pingIndexNow(posts: CompendiumPostMeta[], dryRun: boolean): Promise<DeliveryResult> {
    const payload = buildIndexNowPayload(posts)
    if (dryRun) {
        return {
            channel: "IndexNow (Bing/Kagi/DDG)",
            target: INDEXNOW_ENDPOINT,
            status: "dry-run",
            detail: `Would submit ${payload.urlList.length} URL(s) verified via /${INDEXNOW_KEY}.txt`,
        }
    }
    try {
        const res = await fetchWithTimeout(
            INDEXNOW_ENDPOINT,
            {
                method: "POST",
                headers: { "Content-Type": "application/json; charset=utf-8" },
                body: JSON.stringify(payload),
            },
            10000
        )
        return {
            channel: "IndexNow (Bing/Kagi/DDG)",
            target: INDEXNOW_ENDPOINT,
            status: res.ok ? "sent" : "failed",
            detail: `HTTP ${res.status} (${payload.urlList.length} URLs)`,
        }
    } catch (err) {
        return {
            channel: "IndexNow (Bing/Kagi/DDG)",
            target: INDEXNOW_ENDPOINT,
            status: "failed",
            detail: err instanceof Error ? err.message : String(err),
        }
    }
}

async function pingWayback(posts: CompendiumPostMeta[], dryRun: boolean): Promise<DeliveryResult[]> {
    const results: DeliveryResult[] = []
    for (const post of posts) {
        const canonical = getCanonicalPostUrl(post.slug)
        const saveUrl = `${WAYBACK_SAVE_PREFIX}${canonical}`
        if (dryRun) {
            results.push({
                channel: "Wayback Machine",
                target: post.slug,
                status: "dry-run",
                detail: `Would request snapshot at ${saveUrl}`,
            })
            continue
        }
        try {
            const res = await fetchWithTimeout(saveUrl, { method: "GET" }, 10000)
            results.push({
                channel: "Wayback Machine",
                target: post.slug,
                status: res.ok || res.status === 302 ? "sent" : "failed",
                detail: `HTTP ${res.status} (best-effort archival)`,
            })
        } catch (err) {
            results.push({
                channel: "Wayback Machine",
                target: post.slug,
                status: "failed",
                detail: `Best-effort skipped: ${err instanceof Error ? err.message : String(err)}`,
            })
        }
    }
    return results
}

async function syndicateBluesky(posts: CompendiumPostMeta[], dryRun: boolean): Promise<DeliveryResult> {
    const handle = process.env.BLUESKY_HANDLE?.trim()
    const password = process.env.BLUESKY_APP_PASSWORD?.trim()
    if (!handle || !password) {
        return {
            channel: "Bluesky (ATProto)",
            target: "bsky.social",
            status: "skipped",
            detail: "Set BLUESKY_HANDLE & BLUESKY_APP_PASSWORD secrets to enable",
        }
    }
    if (dryRun) {
        return {
            channel: "Bluesky (ATProto)",
            target: handle,
            status: "dry-run",
            detail: `Would publish ${posts.length} factual post(s)`,
        }
    }
    try {
        const sessionRes = await fetchWithTimeout(
            "https://bsky.social/xrpc/com.atproto.server.createSession",
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ identifier: handle, password }),
            },
            10000
        )
        if (!sessionRes.ok) {
            return {
                channel: "Bluesky (ATProto)",
                target: handle,
                status: "failed",
                detail: `Auth HTTP ${sessionRes.status}`,
            }
        }
        const session = (await sessionRes.json()) as { accessJwt: string; did: string }
        for (const post of posts) {
            const url = getCanonicalPostUrl(post.slug)
            const prefix = `${post.title}\n\n`
            const text = `${prefix}${url}`
            const byteStart = Buffer.byteLength(prefix, "utf-8")
            const byteEnd = Buffer.byteLength(text, "utf-8")
            const recordRes = await fetchWithTimeout(
                "https://bsky.social/xrpc/com.atproto.repo.createRecord",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${session.accessJwt}`,
                    },
                    body: JSON.stringify({
                        repo: session.did,
                        collection: "app.bsky.feed.post",
                        record: {
                            $type: "app.bsky.feed.post",
                            text,
                            createdAt: new Date().toISOString(),
                            facets: [
                                {
                                    index: { byteStart, byteEnd },
                                    features: [{ $type: "app.bsky.richtext.facet#link", uri: url }],
                                },
                            ],
                            embed: {
                                $type: "app.bsky.embed.external",
                                external: {
                                    uri: url,
                                    title: post.title,
                                    description: post.excerpt,
                                },
                            },
                        },
                    }),
                },
                10000
            )
            if (!recordRes.ok) {
                return {
                    channel: "Bluesky (ATProto)",
                    target: handle,
                    status: "failed",
                    detail: `Post HTTP ${recordRes.status} for ${post.slug}`,
                }
            }
        }
        return {
            channel: "Bluesky (ATProto)",
            target: handle,
            status: "sent",
            detail: `Published ${posts.length} post(s)`,
        }
    } catch (err) {
        return {
            channel: "Bluesky (ATProto)",
            target: handle,
            status: "failed",
            detail: err instanceof Error ? err.message : String(err),
        }
    }
}

async function syndicateMastodon(posts: CompendiumPostMeta[], dryRun: boolean): Promise<DeliveryResult> {
    const instance = process.env.MASTODON_INSTANCE_URL?.trim().replace(/\/+$/, "")
    const token = process.env.MASTODON_ACCESS_TOKEN?.trim()
    if (!instance || !token) {
        return {
            channel: "Mastodon",
            target: "infosec.exchange",
            status: "skipped",
            detail: "Set MASTODON_INSTANCE_URL & MASTODON_ACCESS_TOKEN secrets to enable",
        }
    }
    if (dryRun) {
        return {
            channel: "Mastodon",
            target: instance,
            status: "dry-run",
            detail: `Would publish ${posts.length} status(es)`,
        }
    }
    try {
        for (const post of posts) {
            const url = getCanonicalPostUrl(post.slug)
            const statusText = `${post.title}\n\n${url}`
            const res = await fetchWithTimeout(
                `${instance}/api/v1/statuses`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                        "Idempotency-Key": `anshc-compendium-${post.slug}`,
                    },
                    body: JSON.stringify({ status: statusText, visibility: "public" }),
                },
                10000
            )
            if (!res.ok) {
                return {
                    channel: "Mastodon",
                    target: instance,
                    status: "failed",
                    detail: `HTTP ${res.status} for ${post.slug}`,
                }
            }
        }
        return {
            channel: "Mastodon",
            target: instance,
            status: "sent",
            detail: `Published ${posts.length} status(es)`,
        }
    } catch (err) {
        return {
            channel: "Mastodon",
            target: instance,
            status: "failed",
            detail: err instanceof Error ? err.message : String(err),
        }
    }
}

async function syndicateWebhook(posts: CompendiumPostMeta[], dryRun: boolean): Promise<DeliveryResult> {
    const webhookUrl = process.env.DISTRIBUTION_WEBHOOK_URL?.trim()
    if (!webhookUrl) {
        return {
            channel: "Custom Webhook",
            target: "webhook",
            status: "skipped",
            detail: "Set DISTRIBUTION_WEBHOOK_URL secret to enable",
        }
    }
    if (dryRun) {
        return {
            channel: "Custom Webhook",
            target: new URL(webhookUrl).host,
            status: "dry-run",
            detail: `Would POST ${posts.length} post event(s)`,
        }
    }
    try {
        const res = await fetchWithTimeout(
            webhookUrl,
            {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    event: "compendium.post.published",
                    site: SITE_URL,
                    posts: posts.map((p) => ({
                        slug: p.slug,
                        title: p.title,
                        url: getCanonicalPostUrl(p.slug),
                        excerpt: p.excerpt,
                        created: p.created,
                        domains: p.domains.map((d) => d.name),
                    })),
                }),
            },
            10000
        )
        return {
            channel: "Custom Webhook",
            target: new URL(webhookUrl).host,
            status: res.ok ? "sent" : "failed",
            detail: `HTTP ${res.status}`,
        }
    } catch (err) {
        return {
            channel: "Custom Webhook",
            target: "webhook",
            status: "failed",
            detail: err instanceof Error ? err.message : String(err),
        }
    }
}

function parseCliArgs(argv: string[]) {
    const flags: Record<string, string | boolean> = {}
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]
        if (arg === "--detect-only" || arg === "--dry-run") {
            flags[arg.slice(2)] = true
        } else if (
            (arg === "--baseline-feed" ||
                arg === "--slug" ||
                arg === "--slugs" ||
                arg === "--summary-file") &&
            i + 1 < argv.length
        ) {
            flags[arg.slice(2)] = argv[++i]
        }
    }
    return flags
}

async function main() {
    const flags = parseCliArgs(process.argv.slice(2))
    const detectOnly = Boolean(flags["detect-only"])
    const dryRun = Boolean(flags["dry-run"])
    const explicitSlug = typeof flags["slug"] === "string" ? flags["slug"].trim() : ""
    const explicitSlugsArg = typeof flags["slugs"] === "string" ? flags["slugs"].trim() : ""
    const baselineFeedPath =
        typeof flags["baseline-feed"] === "string" ? flags["baseline-feed"].trim() : ""
    const summaryFile =
        typeof flags["summary-file"] === "string"
            ? flags["summary-file"].trim()
            : process.env.GITHUB_STEP_SUMMARY || ""

    const allPosts = getAllPostsMeta()

    let targetPosts: CompendiumPostMeta[] = []
    if (explicitSlugsArg) {
        const wantedSlugs = new Set(
            explicitSlugsArg
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .filter(Boolean)
        )
        targetPosts = allPosts.filter((p) => !p.draft && wantedSlugs.has(p.slug.toLowerCase()))
    } else if (explicitSlug) {
        targetPosts = detectNewlyPublishedPosts(allPosts, null, explicitSlug)
    } else {
        let baselineUrls: Set<string> | null = null
        if (baselineFeedPath && fs.existsSync(baselineFeedPath)) {
            const xml = fs.readFileSync(baselineFeedPath, "utf-8")
            if (xml.includes("<rss")) {
                baselineUrls = extractFeedUrls(xml)
            }
        }
        targetPosts = detectNewlyPublishedPosts(allPosts, baselineUrls)
    }

    if (detectOnly) {
        const slugs = targetPosts.map((p) => p.slug)
        const hasNewPosts = slugs.length > 0
        if (process.env.GITHUB_OUTPUT) {
            fs.appendFileSync(
                process.env.GITHUB_OUTPUT,
                `has_new_posts=${hasNewPosts}\nnew_slugs=${slugs.join(",")}\n`,
                "utf-8"
            )
        }
        console.log(JSON.stringify({ hasNewPosts, slugs }))
        return
    }

    if (targetPosts.length === 0) {
        console.log("✓ No newly published Compendium posts detected; skipping distribution.")
        return
    }

    if (!dryRun) {
        await waitForLiveUrls(targetPosts)
    }

    const deliveries: DeliveryResult[] = []
    deliveries.push(await pingWebSub(dryRun))
    deliveries.push(await pingIndexNow(targetPosts, dryRun))
    deliveries.push(...(await pingWayback(targetPosts, dryRun)))
    deliveries.push(await syndicateBluesky(targetPosts, dryRun))
    deliveries.push(await syndicateMastodon(targetPosts, dryRun))
    deliveries.push(await syndicateWebhook(targetPosts, dryRun))

    const brief = renderDistributionBriefMarkdown(targetPosts, deliveries)
    console.log(brief)

    if (summaryFile) {
        fs.appendFileSync(summaryFile, `${brief}\n`, "utf-8")
    }
}

if (process.argv[1] && process.argv[1].endsWith("distribute-compendium.ts")) {
    main().catch((err) => {
        console.error("Compendium distribution failed:", err)
        process.exit(1)
    })
}
