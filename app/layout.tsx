import type React from "react"
import type { Metadata } from "next"
import { Inter, JetBrains_Mono } from "next/font/google"
import "./globals.css"
import Header from "@/components/header"
import Footer from "@/components/footer"

const inter = Inter({
    subsets: ["latin"],
    variable: "--font-sans",
    display: "swap",
    fallback: ["system-ui", "sans-serif"],
})

const jetbrainsMono = JetBrains_Mono({
    subsets: ["latin"],
    variable: "--font-mono",
    display: "swap",
    fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
})

export const metadata: Metadata = {
    metadataBase: new URL("https://anshc.me"),
    title: {
        template: "%s | Ansh Chandnani",
        default: "Ansh Chandnani — Offensive Security Engineer & Researcher",
    },
    description:
        "Offensive Security Engineer at Google. Researching OS & kernel internals, eBPF telemetry evasion, adversarial AI evaluation, and red-team systems.",
    alternates: {
        canonical: "/",
        types: {
            "application/rss+xml": "/feed.xml",
        },
    },
    openGraph: {
        title: "Ansh Chandnani — Offensive Security Engineer & Researcher",
        description:
            "Offensive Security Engineer at Google. Researching OS & kernel internals, eBPF telemetry evasion, adversarial AI evaluation, and red-team systems.",
        url: "https://anshc.me/",
        siteName: "Ansh Chandnani",
        type: "website",
    },
    twitter: {
        card: "summary",
        title: "Ansh Chandnani — Offensive Security Engineer & Researcher",
        description:
            "Offensive Security Engineer at Google. Researching OS & kernel internals, eBPF telemetry evasion, adversarial AI evaluation, and red-team systems.",
    },
}

const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Ansh Chandnani",
    url: "https://anshc.me",
    image: "https://anshc.me/AnshC.png",
    jobTitle: "Security Engineer, Offensive Security",
    worksFor: {
        "@type": "Organization",
        name: "Google",
    },
    sameAs: [
        "https://github.com/mrdebator",
        "https://www.linkedin.com/in/anshchandnani/",
        "https://scholar.google.com/citations?user=NL8EffQAAAAJ",
    ],
}

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const scriptSrc =
        process.env.NODE_ENV === "development"
            ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
            : "script-src 'self' 'unsafe-inline'"

    const cspContent =
        [
            "default-src 'self'",
            scriptSrc,
            "style-src 'self' 'unsafe-inline'",
            "img-src 'self' data: blob:",
            "font-src 'self' data:",
            "connect-src 'self'",
            "object-src 'none'",
            "base-uri 'self'",
            "form-action 'self'",
            "upgrade-insecure-requests",
        ].join("; ") + ";"

    return (
        <html lang="en" className={`dark ${inter.variable} ${jetbrainsMono.variable}`}>
            <head>
                <meta httpEquiv="Content-Security-Policy" content={cspContent} />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{
                        __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c"),
                    }}
                />
            </head>
            <body className={inter.className}>
                <Header />
                {children}
                <Footer />
            </body>
        </html>
    )
}
