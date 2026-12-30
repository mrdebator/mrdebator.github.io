"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    Home,
    Menu,
    X,
    Briefcase,
    Feather,
    Code,
    Award,
    BookOpen,
    FileText,
} from "lucide-react"

const mainNavLinks = [
    { name: "Experience", href: "/experience", icon: Briefcase },
    { name: "Research", href: "/research", icon: Feather },
    { name: "Service", href: "/service", icon: Award },
    { name: "Projects", href: "/projects", icon: Code },
    { name: "Compendium", href: "/compendium", icon: BookOpen },
]

const mobileBottomBarLinks = [
    { name: "Home", href: "/", icon: Home },
    { name: "Experience", href: "/experience", icon: Briefcase },
]

export default function Header() {
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const pathname = usePathname()

    useEffect(() => {
        if (!isMenuOpen) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") setIsMenuOpen(false)
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [isMenuOpen])

    const isActive = (path: string) => {
        if (!pathname) return false
        if (path === "/") return pathname === "/"
        if (
            path === "/research" &&
            pathname.startsWith("/labs/ics-ontology-research")
        ) {
            return true
        }
        if (
            path === "/projects" &&
            pathname.startsWith("/labs") &&
            !pathname.startsWith("/labs/ics-ontology-research")
        ) {
            return true
        }
        return pathname.startsWith(path)
    }

    return (
        <>
            {/* --- DESKTOP / TABLET PILL NAVIGATION --- */}
            <header className="hidden md:flex justify-center fixed top-4 left-0 right-0 z-50 pointer-events-none px-4">
                <nav
                    aria-label="Primary navigation"
                    className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 bg-slate-900/90 border border-slate-700/80 rounded-full shadow-lg px-3 py-2 max-w-[calc(100vw-2rem)] whitespace-nowrap overflow-x-auto scrollbar-none"
                >
                    <Link
                        href="/"
                        title="Home"
                        aria-label="Home"
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors flex-shrink-0 ${
                            isActive("/")
                                ? "bg-slate-700 text-white"
                                : "text-gray-400 hover:text-white"
                        }`}
                    >
                        <Home className="h-5 w-5 flex-shrink-0" />
                    </Link>

                    <div className="h-6 w-px bg-slate-600 mx-1 flex-shrink-0" aria-hidden="true" />

                    {mainNavLinks.map((link, idx) => {
                        const active = isActive(link.href)
                        return (
                            <React.Fragment key={link.name}>
                                {idx > 0 && (
                                    <span
                                        className="hidden md:inline lg:hidden text-slate-600 select-none text-sm"
                                        aria-hidden="true"
                                    >
                                        |
                                    </span>
                                )}
                                <Link
                                    href={link.href}
                                    title={link.name}
                                    aria-label={link.name}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex items-center gap-2 py-1.5 rounded-full transition-colors text-sm font-medium flex-shrink-0 ${
                                        active
                                            ? "bg-slate-700 text-white px-3"
                                            : "text-gray-400 hover:text-white px-2.5 lg:px-3"
                                    }`}
                                >
                                    <link.icon className="hidden lg:block h-5 w-5 flex-shrink-0" />
                                    <span>{link.name}</span>
                                </Link>
                            </React.Fragment>
                        )
                    })}

                    <div className="h-6 w-px bg-slate-600 mx-1 flex-shrink-0" aria-hidden="true" />

                    <a
                        href="/AnshC.pdf"
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Resume"
                        aria-label="Resume"
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full transition-colors text-sm font-medium text-gray-400 hover:text-white flex-shrink-0"
                    >
                        <FileText className="h-5 w-5 flex-shrink-0" />
                    </a>
                </nav>
            </header>

            {/* --- MOBILE NAVIGATION --- */}
            <div className="md:hidden">
                <nav
                    aria-label="Mobile quick navigation"
                    className="fixed bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-slate-900/90 border border-slate-700/80 rounded-full shadow-lg px-4 py-3 z-50"
                >
                    {mobileBottomBarLinks.map((link) => (
                        <Link
                            key={link.name}
                            href={link.href}
                            title={link.name}
                            aria-label={link.name}
                            className={`p-2 rounded-full transition-colors ${
                                isActive(link.href)
                                    ? "bg-slate-700 text-white"
                                    : "text-gray-400 hover:text-white"
                            }`}
                        >
                            <link.icon className="h-6 w-6" />
                        </Link>
                    ))}
                    <button
                        type="button"
                        onClick={() => setIsMenuOpen(true)}
                        title="Open menu"
                        aria-label="Open navigation menu"
                        aria-expanded={isMenuOpen}
                        className="p-2 rounded-full text-gray-400 hover:text-white"
                    >
                        <Menu className="h-6 w-6" />
                    </button>
                </nav>

                {isMenuOpen && (
                    <>
                        <div
                            onClick={() => setIsMenuOpen(false)}
                            className="fixed inset-0 bg-black/60 z-[55]"
                            aria-hidden="true"
                        />
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label="Site navigation"
                            className="fixed bottom-0 left-0 right-0 bg-slate-900 rounded-t-2xl p-4 z-[60] border-t border-slate-700"
                        >
                            <div className="container mx-auto">
                                <button
                                    type="button"
                                    onClick={() => setIsMenuOpen(false)}
                                    title="Close menu"
                                    aria-label="Close navigation menu"
                                    className="absolute top-4 right-4 text-gray-500 hover:text-white"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                                <div className="pt-8 pb-4 grid grid-cols-3 gap-4 text-center">
                                    <Link
                                        href="/"
                                        onClick={() => setIsMenuOpen(false)}
                                        className={`flex flex-col items-center gap-1 ${
                                            isActive("/") ? "text-white" : "text-gray-400"
                                        }`}
                                    >
                                        <Home className="h-7 w-7" />
                                        <span className="text-xs">Home</span>
                                    </Link>
                                    {mainNavLinks.map((link) => (
                                        <Link
                                            key={link.name}
                                            href={link.href}
                                            onClick={() => setIsMenuOpen(false)}
                                            className={`flex flex-col items-center gap-1 ${
                                                isActive(link.href) ? "text-white" : "text-gray-400"
                                            }`}
                                        >
                                            <link.icon className="h-7 w-7" />
                                            <span className="text-xs">{link.name}</span>
                                        </Link>
                                    ))}
                                    <a
                                        href="/AnshC.pdf"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => setIsMenuOpen(false)}
                                        className="flex flex-col items-center gap-1 text-gray-400 hover:text-white"
                                    >
                                        <FileText className="h-7 w-7" />
                                        <span className="text-xs">Resume</span>
                                    </a>
                                </div>
                            </div>
                        </div>
                    </>
                )}
            </div>
        </>
    )
}
