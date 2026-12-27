import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

interface InlineLinkProps {
    href: string
    children: string
    external?: boolean
    showArrow?: boolean
}

export default function InlineLink({
    href,
    children,
    external,
    showArrow = true,
}: InlineLinkProps) {
    const isExternal =
        external ??
        (href.startsWith("http://") ||
            href.startsWith("https://") ||
            href.startsWith("mailto:"))
    const className =
        "group text-emerald-400 hover:text-emerald-300 transition-colors"

    let inner: React.ReactNode
    if (showArrow) {
        const lastSpace = children.lastIndexOf(" ")
        const leading = lastSpace >= 0 ? children.slice(0, lastSpace + 1) : ""
        const trailing = lastSpace >= 0 ? children.slice(lastSpace + 1) : children
        inner = (
            <>
                {leading && (
                    <span className="group-hover:underline underline-offset-4">
                        {leading}
                    </span>
                )}
                <span className="whitespace-nowrap">
                    <span className="group-hover:underline underline-offset-4">
                        {trailing}
                    </span>
                    <ArrowUpRight
                        className="inline-block h-4 w-4 ml-0.5 -translate-y-0.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-1"
                        aria-hidden="true"
                    />
                </span>
            </>
        )
    } else {
        inner = (
            <span className="group-hover:underline underline-offset-4">
                {children}
            </span>
        )
    }

    if (isExternal) {
        return (
            <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
            >
                {inner}
            </a>
        )
    }

    return (
        <Link href={href} className={className}>
            {inner}
        </Link>
    )
}
