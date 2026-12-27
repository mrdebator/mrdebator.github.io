import type { Metadata } from "next"

interface PageMetadataOptions {
    title: string
    description: string
    path: `/${string}/`
    rssFeed?: string
}

export function createPageMetadata({
    title,
    description,
    path,
    rssFeed,
}: PageMetadataOptions): Metadata {
    const fullTitle = `${title} | Ansh Chandnani`
    const url = `https://anshc.me${path}`

    return {
        title,
        description,
        alternates: {
            canonical: path,
            ...(rssFeed
                ? { types: { "application/rss+xml": rssFeed } }
                : {}),
        },
        openGraph: {
            title: fullTitle,
            description,
            url,
            siteName: "Ansh Chandnani",
            type: "website",
        },
        twitter: {
            card: "summary",
            title: fullTitle,
            description,
        },
    }
}
