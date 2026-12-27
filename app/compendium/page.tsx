import { BookOpen, Rss } from "lucide-react"
import SectionHeading from "@/components/section-heading"
import { getAllPostsMeta } from "@/lib/compendium"
import { COMPENDIUM_DOMAINS } from "@/lib/domains"
import { createPageMetadata } from "@/lib/metadata"
import CompendiumClientPage from "./CompendiumClientPage"

const PAGE_SUBTITLE =
    "A curation of rabbit holes, intellectual omnivory, and breaking things to see how they work."

export const metadata = createPageMetadata({
    title: "Compendium",
    description: PAGE_SUBTITLE,
    path: "/compendium/",
    rssFeed: "/feed.xml",
})

export default function CompendiumPage() {
    const posts = getAllPostsMeta()
        .filter((p) => !p.draft)
        .map(({ rawContent: _rawContent, ...post }) => post)

    const domainsWithCounts = COMPENDIUM_DOMAINS.map((domain) => {
        const count = posts.filter((p) =>
            p.domains.some((d) => d.id === domain.id)
        ).length
        return { domain, count }
    }).filter((item) => item.count > 0)

    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-16">
            <div className="max-w-4xl mx-auto px-4">
                <div className="flex flex-col items-center text-center gap-4">
                    <BookOpen className="h-12 w-12 text-primary" />
                    <SectionHeading
                        title="Compendium"
                        subtitle={PAGE_SUBTITLE}
                    />
                    <div className="-mt-10 mb-8">
                        <a
                            href="/feed.xml"
                            className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full bg-slate-900/80 text-gray-400 hover:text-white border border-slate-800 transition-colors"
                        >
                            <Rss className="h-3.5 w-3.5" />
                            RSS Feed
                        </a>
                    </div>
                </div>
                <CompendiumClientPage
                    initialPosts={posts}
                    domainsWithCounts={domainsWithCounts}
                />
            </div>
        </main>
    )
}
