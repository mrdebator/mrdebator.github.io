import React from "react"
import InlineLink from "@/components/inline-link"

interface TextWithLinksProps {
    text: string
    showArrow?: boolean
}

export default function TextWithLinks({
    text,
    showArrow = true,
}: TextWithLinksProps) {
    // Matches [text](url) and optional [text](url "no-arrow") to suppress the arrow per link
    const linkRegex = /\[([^\]]+)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g

    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null

    while ((match = linkRegex.exec(text)) !== null) {
        const [fullMatch, linkText, url, titleAttr] = match
        const matchIndex = match.index

        if (matchIndex > lastIndex) {
            parts.push(text.substring(lastIndex, matchIndex))
        }

        const isSafeUrl =
            url.startsWith("/") ||
            url.startsWith("https://") ||
            url.startsWith("http://") ||
            url.startsWith("mailto:")

        if (isSafeUrl) {
            parts.push(
                <InlineLink
                    key={matchIndex}
                    href={url}
                    showArrow={showArrow && titleAttr !== "no-arrow"}
                >
                    {linkText}
                </InlineLink>
            )
        } else {
            parts.push(linkText)
        }

        lastIndex = matchIndex + fullMatch.length
    }

    if (lastIndex < text.length) {
        parts.push(text.substring(lastIndex))
    }

    return <>{parts}</>
}
