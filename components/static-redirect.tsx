"use client"

import { useEffect } from "react"
import Link from "next/link"

interface StaticRedirectProps {
    to: string
    label: string
    preserveHash?: boolean
}

export default function StaticRedirect({
    to,
    label,
    preserveHash = false,
}: StaticRedirectProps) {
    useEffect(() => {
        const hash = preserveHash && window.location.hash ? window.location.hash : ""
        window.location.replace(`${to}${hash}`)
    }, [to, preserveHash])

    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
            <meta httpEquiv="refresh" content={`0; url=${to}`} />
            <link rel="canonical" href={`https://anshc.me${to}`} />
            <p className="text-muted-foreground mb-2">Redirecting to {label}...</p>
            <Link
                href={to}
                className="font-mono text-sm text-emerald-400 hover:underline underline-offset-4"
            >
                Continue to {to}
            </Link>
        </main>
    )
}
