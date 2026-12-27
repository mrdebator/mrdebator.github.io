"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { SiLinkedin, SiGithub } from "react-icons/si"
import { Rss } from "lucide-react"

export default function Footer() {
    const pathname = usePathname()
    if (pathname?.startsWith("/labs")) {
        return null
    }

    const currentYear = new Date().getFullYear()

    const socialLinks = [
        {
            name: "LinkedIn",
            href: "https://linkedin.com/in/anshchandnani",
            icon: SiLinkedin,
            external: true,
        },
        {
            name: "GitHub",
            href: "https://github.com/mrdebator",
            icon: SiGithub,
            external: true,
        },
        {
            name: "RSS Feed",
            href: "/feed.xml",
            icon: Rss,
            external: false,
        },
    ]

    return (
        <footer className="py-8 pb-24 md:pb-8">
            <div className="container mx-auto px-4 flex flex-col items-center gap-4 md:flex-row md:justify-between">
                <p className="text-sm text-muted-foreground">
                    &copy; {currentYear} / Ansh Chandnani
                </p>

                <div className="flex items-center gap-6">
                    {socialLinks.map((link) =>
                        link.external ? (
                            <Link
                                key={link.name}
                                href={link.href}
                                target="_blank"
                                rel="me noopener noreferrer"
                                title={link.name}
                                className="text-muted-foreground transition-colors hover:text-primary"
                            >
                                <link.icon className="h-5 w-5" />
                                <span className="sr-only">{link.name}</span>
                            </Link>
                        ) : (
                            <a
                                key={link.name}
                                href={link.href}
                                title={link.name}
                                className="text-muted-foreground transition-colors hover:text-primary"
                            >
                                <link.icon className="h-5 w-5" />
                                <span className="sr-only">{link.name}</span>
                            </a>
                        )
                    )}
                </div>
            </div>
        </footer>
    )
}
