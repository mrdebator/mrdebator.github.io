import assert from "assert"
import fs from "fs"
import path from "path"
import type { CompendiumPostMeta } from "../lib/compendium"
import { COMPENDIUM_DOMAINS } from "../lib/domains"
import { INDEXNOW_KEY, SITE_URL, WEBSUB_HUB_URL, absolutizeFeedHtml } from "./generate-feeds"
import {
    buildHnSubmissionTitle,
    buildIndexNowPayload,
    detectNewlyPublishedPosts,
    extractFeedUrls,
    mapDomainsToLobstersTags,
    renderDistributionBriefMarkdown,
} from "./distribute-compendium"

function runDistributionTests() {
    console.log("==================================================")
    console.log("   COMPENDIUM DISTRIBUTION & FEED TEST SUITE      ")
    console.log("==================================================\n")

    // 1. Test absolutizeFeedHtml for RSS reader compatibility
    const relativeHtml =
        '<p>Read <a href="/research/#acm-aiccc-2024">paper</a>, <a href="https://example.com">ext</a>, <a href="//cdn.example.com/a">proto</a>, and <img src="/AnshC.png" /></p>'
    const absHtml = absolutizeFeedHtml(relativeHtml)
    assert.ok(absHtml.includes(`href="${SITE_URL}/research/#acm-aiccc-2024"`), "Root-relative href must be absolutized")
    assert.ok(absHtml.includes('href="https://example.com"'), "External href must remain intact")
    assert.ok(absHtml.includes('href="//cdn.example.com/a"'), "Protocol-relative href must remain intact")
    assert.ok(absHtml.includes(`src="${SITE_URL}/AnshC.png"`), "Root-relative src must be absolutized")
    console.log("✓ PASS: absolutizeFeedHtml rewrites root-relative RSS links & images cleanly")

    // 2. Verify generated public/feed.xml & public/<INDEXNOW_KEY>.txt
    const publicDir = path.join(process.cwd(), "public")
    const feedXml = fs.readFileSync(path.join(publicDir, "feed.xml"), "utf-8")
    assert.ok(
        feedXml.includes(`<atom:link href="${WEBSUB_HUB_URL}" rel="hub" />`),
        "feed.xml must declare WebSub hub link"
    )
    assert.ok(!/href="\/(?!\/)/.test(feedXml), "feed.xml must not contain root-relative href=/ links")
    const keyFilePath = path.join(publicDir, `${INDEXNOW_KEY}.txt`)
    assert.ok(fs.existsSync(keyFilePath), `IndexNow key file public/${INDEXNOW_KEY}.txt must exist`)
    assert.strictEqual(fs.readFileSync(keyFilePath, "utf-8").trim(), INDEXNOW_KEY, "IndexNow key file contents must match key")
    console.log("✓ PASS: public/feed.xml WebSub hub, absolutized URLs, and IndexNow key file verified")

    // 3. Test extractFeedUrls & detectNewlyPublishedPosts idempotency
    const liveUrls = extractFeedUrls(feedXml)
    assert.ok(liveUrls.has(`${SITE_URL}/compendium/evading-ebpf-based-edrs/`), "extractFeedUrls must parse eBPF post")
    assert.ok(liveUrls.has(`${SITE_URL}/compendium/surveillance-capitalism/`), "extractFeedUrls must parse Surveillance Capitalism post")

    const osDomain = COMPENDIUM_DOMAINS.find((d) => d.id === "os-internals")!
    const secDomain = COMPENDIUM_DOMAINS.find((d) => d.id === "ethical-hacking")!

    const mockPosts: CompendiumPostMeta[] = [
        {
            slug: "evading-ebpf-based-edrs",
            title: "Evading eBPF-Based EDRs",
            created: "2026-10-31 00:01",
            formattedDate: "October 31, 2026",
            domains: [osDomain, secDomain],
            readingTimeMinutes: 10,
            excerpt: "Asynchronous observability is not synchronous enforcement.",
            draft: false,
            filename: "Evading eBPF-Based EDRs.md",
        },
        {
            slug: "new-kernel-research",
            title: "Bypassing Kernel Telemetry via Ring Buffer Pressure",
            created: "2026-12-30 10:00",
            formattedDate: "December 30, 2026",
            domains: [osDomain, secDomain],
            readingTimeMinutes: 8,
            excerpt: "Deep dive into kernel ring buffer saturation mechanics.",
            draft: false,
            filename: "New Kernel Research.md",
        },
        {
            slug: "wip-draft-post",
            title: "Work in Progress Draft",
            created: "2026-12-30 11:00",
            formattedDate: "December 30, 2026",
            domains: [secDomain],
            readingTimeMinutes: 4,
            excerpt: "Unpublished draft note.",
            draft: true,
            filename: "WIP Draft.md",
        },
    ]

    // Case A: Already live -> empty
    assert.deepStrictEqual(
        detectNewlyPublishedPosts([mockPosts[0]], liveUrls).map((p) => p.slug),
        [],
        "Already-live posts must not re-trigger distribution"
    )
    // Case B: New published post detected, draft ignored
    assert.deepStrictEqual(
        detectNewlyPublishedPosts(mockPosts, liveUrls).map((p) => p.slug),
        ["new-kernel-research"],
        "Only newly published non-draft posts must be selected"
    )
    // Case C: Missing baseline fails closed -> empty
    assert.deepStrictEqual(
        detectNewlyPublishedPosts(mockPosts, null).map((p) => p.slug),
        [],
        "Missing baseline must fail closed to prevent historical blasts"
    )
    // Case D: Explicit slug override works even with null baseline, still respects !draft
    assert.deepStrictEqual(
        detectNewlyPublishedPosts(mockPosts, null, "evading-ebpf-based-edrs").map((p) => p.slug),
        ["evading-ebpf-based-edrs"],
        "Explicit slug must select published post"
    )
    assert.deepStrictEqual(
        detectNewlyPublishedPosts(mockPosts, null, "wip-draft-post").map((p) => p.slug),
        [],
        "Explicit slug must never distribute a draft post"
    )
    console.log("✓ PASS: Idempotent detection, draft filtering, fail-closed baseline, and explicit slug override verified")

    // 4. Test IndexNow payload, Lobste.rs tag mapping, HN title check, and Markdown brief
    const indexNow = buildIndexNowPayload([mockPosts[1]])
    assert.strictEqual(indexNow.host, "anshc.me")
    assert.strictEqual(indexNow.key, INDEXNOW_KEY)
    assert.strictEqual(indexNow.keyLocation, `${SITE_URL}/${INDEXNOW_KEY}.txt`)
    assert.ok(indexNow.urlList.includes(`${SITE_URL}/compendium/new-kernel-research/`))
    assert.ok(indexNow.urlList.includes(`${SITE_URL}/feed.xml`))

    const tags = mapDomainsToLobstersTags([osDomain, secDomain])
    assert.deepStrictEqual(tags, ["linux", "osdev", "security"])

    const longTitle = "A".repeat(95)
    const hnCheck = buildHnSubmissionTitle(longTitle)
    assert.strictEqual(hnCheck.truncated, true)
    assert.strictEqual(hnCheck.title.length, 80)

    const brief = renderDistributionBriefMarkdown([mockPosts[1]], [
        { channel: "IndexNow", target: "api.indexnow.org", status: "dry-run", detail: "OK" },
    ])
    assert.ok(brief.includes("https://lobste.rs/stories/new?url="), "Brief must include Lobste.rs submit link")
    assert.ok(brief.includes("https://news.ycombinator.com/submitlink?u="), "Brief must include HN submit link")
    assert.ok(brief.includes("https://www.reddit.com/r/netsec/submit?url="), "Brief must include r/netsec submit link")
    assert.ok(brief.includes("tl;dr sec"), "Brief must include newsletter submission blurb")
    console.log("✓ PASS: IndexNow payload, Lobste.rs tags, HN 80-char guard, and Markdown brief verified")

    console.log("\n==================================================")
    console.log("   ALL DISTRIBUTION & FEED TESTS PASSED!          ")
    console.log("==================================================\n")
}

runDistributionTests()
