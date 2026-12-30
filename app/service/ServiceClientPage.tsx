"use client"

import React, { useState, useEffect, useCallback } from "react"
import NextImage from "next/image"
import Link from "next/link"
import {
    Award,
    Gavel,
    Mic,
    Newspaper,
    Trophy,
    GraduationCap,
    Star,
} from "lucide-react"
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import FilterPillBar, { type FilterPillItem } from "@/components/filter-pill-bar"

type ServiceCategoryId = "judging" | "speaking" | "media" | "leadership"

interface MediaFeatureItem {
    title: string
    subtitle: string
    description?: string
    imageUrl: string
    link: string
}

const HASH_TO_CATEGORY: Record<
    string,
    { category: ServiceCategoryId; subAnchor?: string }
> = {
    judging: { category: "judging" },
    speaking: { category: "speaking" },
    media: { category: "media" },
    leadership: { category: "leadership" },
    president: { category: "leadership", subAnchor: "president" },
    honors: { category: "leadership", subAnchor: "honors" },
}

const judgingItems = [
    {
        title: "Co-organizer & Judge, BSides SF CTF",
        organization: "BSides San Francisco",
        date: "2024 - Present",
        imageUrl: "/involvements/bsides.jpg",
        bullets: [
            "Co-organized and judged a large-scale Capture-the-Flag (CTF) competition for 3,200+ participants from around the world.",
            "Crafted unique challenges spanning a wide range of modern cybersecurity domains including Forensics, Reverse Engineering, Pwn, AI/ML, and Cryptography.",
            "Hosted novel on-site engagement activities, including physical lock picking challenges and interactive QR code scavenger hunts.",
        ],
    },
    {
        title: "Review Board Member",
        organization:
            "Undergraduate Research & Enrichment Programs, Pennoni Honors College, Drexel University",
        date: "Jan 2026 - Mar 2026",
        imageUrl: "/involvements/star.jpeg",
        bullets: [
            "Selected as an Alumni Reviewer for Drexel University's Undergraduate Research & Enrichment Programs (UREP), dedicating time to evaluate and mentor the next generation of STEM innovators applying to the Students Tackling Advanced Research (STAR) Scholars Program.",
            "Critically assessed technical research proposals from College of Computing & Informatics (CCI) candidates, analyzing students' grasp of advanced research topics ranging from LLM optimization and zero-shot models to physiological data science applications.",
            "Conducted holistic evaluations of applicants' academic rigor, collaborative skills, and research motivations, identifying top-tier undergraduate talent demonstrating exceptional technical maturity and first-principles thinking.",
        ],
    },
    {
        title: "Judge, Startup in a Weekend",
        organization: "The Foundry",
        date: "Nov 2025",
        imageUrl: "/involvements/foundry.jpg",
        bullets: [
            "Evaluated technical demonstrations and implementations for 40+ teams during a high-stakes, 36-hour buildathon with over 120 participants.",
            "Analyzed software prototypes for technical complexity, soundness, and scalability alongside senior practitioners from Google, Microsoft, and Meta.",
            "Provided qualitative feedback and scoring on the implementation quality and original technical contributions of emerging software products.",
        ],
    },
]

const speakingItems: MediaFeatureItem[] = [
    {
        title: "eBPF & AI-Powered EDRs: Can Red Teams Still Win?",
        subtitle: "Red Team Summit 2025",
        description: "Presented research on evading eBPF and AI-powered EDRs to 60+ Red Teams across the world at the Red Team Summit hosted by Microsoft.",
        imageUrl: "/involvements/rts.png",
        link: "/involvements/eBPF-AI-Powered-EDRs.pdf",
    },
    {
        title: "42 Breaches: A Red Teamer's Guide",
        subtitle: "HackTheBox - CubeCast Podcast",
        description:
            "A deep dive into my career path, from coding as a kid to breaking systems for a living. I discuss my curiosities, learning through CTFs, dealing with imposter syndrome, and my views on AI in cybersecurity.",
        imageUrl: "/media/cubecast.jpeg",
        link: "https://open.spotify.com/episode/7EUIUtQiDj61YLMswY4r7P",
    },
    {
        title: "Guest Lecture: Cybersecurity 101",
        subtitle: "Northeastern University",
        description:
            "Invited to speak about the critical role of cybersecurity in today's business world, the evolving landscape of threats, and best practices for personal security.",
        imageUrl: "/media/northeastern.jpg",
        link: "https://www.linkedin.com/posts/anshchandnani_guestlecture-cybersecurity-education-activity-7318535303529410561-kCRr",
    },
    {
        title: "Cracking the Security Engineering Interview",
        subtitle: "Exponent (YouTube Collaboration)",
        description:
            "Invited by Exponent to demonstrate a Security Engineering Interview, answering the question, 'How does the internet work?'",
        imageUrl: "/media/exponent.jpg",
        link: "https://youtu.be/GM9yGj5tdHc",
    },
    {
        title: "Guest Lecture: AI in Project Management",
        subtitle: "Drexel University (as Teaching Assistant)",
        description:
            "Delivered a lecture to senior-level students on the practical applications and challenges of integrating AI into modern project management workflows.",
        imageUrl: "/media/gemini-lecturer.png",
        link: "https://youtu.be/LuvLLymq49M",
    },
    {
        title: "Best Poster Presentation",
        subtitle: "Stanford Research Conference 2021",
        description: "Awarded Best Poster Presentation for our research modeling attack paths in environments with Industrial Control Systems (ICS) using semantic graphs.",
        imageUrl: "/involvements/src.png",
        link: "/involvements/src_best_poster.pdf",
    },
    {
        title: "Ontology Modeling for ICS Security",
        subtitle: "Harvard National Collegiate Research Conference 2020",
        description: "Presented research on using RDF/OWL ontologies and SPARQL queries to map vulnerabilities, exploits, and business impact for Industrial Control Systems (ICS).",
        imageUrl: "/involvements/harvard.webp",
        link: "/labs/ics-ontology-research/",
    },
]

const mediaItems: MediaFeatureItem[] = [
    {
        title: "Technical.ly Interview - Featured on Campus Billboards",
        subtitle: "Technical.ly Philly & Drexel University",
        description:
            "My interview on my big-tech co-op experiences was featured by the university on digital billboards across campus.",
        link: "https://technical.ly/professional-development/whats-it-like-intern-big-tech-company-google-amazon-meta/",
        imageUrl: "/media/technically_billboard.jpg",
    },
    {
        title: "CTFs to Google: Real Lessons from a Cybersecurity Pro",
        subtitle: "Defense Logic Blog, by Kartavya Ojha",
        description:
            "A featured post from a mentee in the cybersecurity field, reflecting on my journey and lessons learned.",
        link: "https://defencelogic.wordpress.com/2025/08/28/the-journey-from-ctfs-to-google-real-lessons-from-a-cybersecurity-pro/",
        imageUrl: "/media/forbes.jpg",
    },
    {
        title: "Learning From the Best of the Best",
        subtitle: "Manuel Meinen, Cybersecurity Analyst at Die Mobiliar",
        description:
            "A fellow cybersecurity analyst's reflection on our inspiring conversation, detailing his key takeaways on the future of AI in cybersecurity.",
        link: "https://www.linkedin.com/posts/manuel-meinen_my-blog-post-of-week-3-is-out-many-thanks-activity-7368366749219442689-pEMr",
        imageUrl: "/media/manuels-blog.jpeg",
    },
    {
        title: "FAANG Intern Panel",
        subtitle: "Society of Asian Scientists and Engineers (SASE)",
        description:
            "Shared my internship experiences and advice with students as part of a panel with peers from top tech companies organized by the Society of Asian Scientists and Engineers (SASE). A full recording of the panel is available upon request.",
        link: "https://www.linkedin.com/posts/anshchandnani_intern-university-tech-activity-6996823618592591872-bE_b",
        imageUrl: "/media/sase.jpeg",
    },
    {
        title: "Day in the Life of a Google Cybersecurity Intern",
        subtitle: "YouTube",
        description:
            "I thought I'd hop on the trend and show you what a day in the life of a Google Security Engineering Intern looks like.",
        link: "https://youtu.be/j8F03zorZgk",
        imageUrl: "/media/day-in-the-life.jpg",
    },
    {
        title: "My First Internship Experience",
        subtitle: "LinkedIn",
        description:
            "A post I made reflecting on my first co-op experience garnered some attention.",
        link: "https://www.linkedin.com/posts/anshchandnani_security-team-engineering-activity-6782391235421188096-dBd5",
        imageUrl: "/media/sig.jpeg",
    },
]

const honorsItems = [
    {
        title: "Regional Winners",
        organization: "Collegiate Penetration Testing Competition 2021",
        icon: Trophy,
    },
    {
        title: "4th Place (out of 113 teams)",
        organization: "CyberSEED CTF 2021",
        icon: Trophy,
    },
    {
        title: "Best Cybersecurity Senior Design Project",
        organization: "Drexel University, 2023",
        icon: Award,
        link: "/involvements/graphit-poster.pdf",
    },
    {
        title: "Second Runners-Up, Senior Design Project",
        organization: "Drexel College of Computing & Informatics, 2023",
        icon: Award,
    },
    {
        title: "A* Award",
        organization: "Drexel CS Department, 2023",
        icon: Star,
        link: "/involvements/cs-award.pdf",
    },
    {
        title: "Distinguished Service Award for Outstanding Leadership",
        organization: "Drexel IS Department, 2023",
        icon: Star,
        link: "/involvements/is-award.pdf",
    },
    {
        title: "Summa Cum Laude",
        organization: "Drexel University, 2023 (CGPA: 3.91 / 4.0)",
        icon: GraduationCap,
    },
]

const filterItems: FilterPillItem[] = [
    {
        id: "judging",
        label: "Judging & Review",
        count: judgingItems.length,
        icon: Gavel,
    },
    {
        id: "speaking",
        label: "Invited Talks",
        count: speakingItems.length,
        icon: Mic,
    },
    {
        id: "media",
        label: "Press & Features",
        count: mediaItems.length,
        icon: Newspaper,
    },
    {
        id: "leadership",
        label: "Leadership & Honors",
        count: 1 + honorsItems.length,
        icon: Trophy,
    },
]

const totalCount =
    judgingItems.length +
    speakingItems.length +
    mediaItems.length +
    1 +
    honorsItems.length

function MediaFeatureCard({ item }: { item: MediaFeatureItem }) {
    const isInternalRoute =
        item.link.startsWith("/") && !item.link.endsWith(".pdf")

    const card = (
        <Card className="bg-slate-900/50 border-slate-800 overflow-hidden h-full group transition-all hover:shadow-xl hover:-translate-y-1">
            <div className="relative aspect-video overflow-hidden">
                <NextImage
                    src={item.imageUrl}
                    alt={`Thumbnail for ${item.title}`}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                />
            </div>
            <CardHeader className="space-y-2">
                <CardTitle className="text-xl">{item.title}</CardTitle>
                <p className="text-sm font-medium text-foreground">
                    {item.subtitle}
                </p>
                {item.description && (
                    <p className="text-base text-muted-foreground leading-relaxed">
                        {item.description}
                    </p>
                )}
            </CardHeader>
        </Card>
    )

    if (isInternalRoute) {
        return <Link href={item.link}>{card}</Link>
    }

    return (
        <a href={item.link} target="_blank" rel="noopener noreferrer">
            {card}
        </a>
    )
}

export default function ServiceClientPage() {
    const [selectedCategory, setSelectedCategory] =
        useState<ServiceCategoryId | null>(null)

    const syncFromHash = useCallback(() => {
        const rawHash = window.location.hash.replace(/^#/, "")
        if (!rawHash) {
            setSelectedCategory(null)
            return
        }

        const resolved = HASH_TO_CATEGORY[rawHash]
        if (!resolved) return

        setSelectedCategory(resolved.category)
        window.requestAnimationFrame(() => {
            if (resolved.subAnchor) {
                document
                    .getElementById(resolved.subAnchor)
                    ?.scrollIntoView({ block: "start" })
            } else {
                window.scrollTo({ top: 0 })
            }
        })
    }, [])

    useEffect(() => {
        syncFromHash()
        window.addEventListener("hashchange", syncFromHash)
        window.addEventListener("popstate", syncFromHash)
        return () => {
            window.removeEventListener("hashchange", syncFromHash)
            window.removeEventListener("popstate", syncFromHash)
        }
    }, [syncFromHash])

    const handleSelectCategory = useCallback((nextId: string | null) => {
        const nextCategory =
            nextId && nextId in HASH_TO_CATEGORY
                ? HASH_TO_CATEGORY[nextId].category
                : null

        setSelectedCategory(nextCategory)

        const nextUrl = nextCategory
            ? `#${nextCategory}`
            : `${window.location.pathname}${window.location.search}`
        window.history.replaceState(null, "", nextUrl)
    }, [])

    const isVisible = (id: ServiceCategoryId) =>
        selectedCategory === null || selectedCategory === id

    return (
        <>
            <FilterPillBar
                ariaLabel="Filter service and community categories"
                allLabel="All"
                totalCount={totalCount}
                items={filterItems}
                selectedId={selectedCategory}
                onSelect={handleSelectCategory}
                className="justify-center -mt-6 mb-12"
            />

            <div className="max-w-6xl mx-auto space-y-16">
                {/* 1. Judging & Technical Review */}
                <section
                    id="judging"
                    aria-hidden={!isVisible("judging")}
                    className={isVisible("judging") ? "scroll-mt-32" : "hidden"}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <Gavel className="h-8 w-8 text-primary" />
                        <h2 className="text-3xl font-bold">
                            Judging &amp; Technical Review
                        </h2>
                    </div>
                    <div className="space-y-6">
                        {judgingItems.map((item) => (
                            <Card
                                key={item.title}
                                className="bg-slate-900/50 border-slate-800 flex flex-col md:flex-row items-center md:items-start gap-6 p-6"
                            >
                                <div className="relative w-full md:w-1/3 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                                    <NextImage
                                        src={item.imageUrl}
                                        alt={item.title}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <div className="flex-grow text-center md:text-left">
                                    <CardTitle className="text-xl">{item.title}</CardTitle>
                                    <CardDescription className="text-lg">
                                        {item.organization}, {item.date}
                                    </CardDescription>
                                    <ul className="list-disc pl-5 mt-2 space-y-1 text-muted-foreground text-lg text-left">
                                        {item.bullets.map((b, i) => (
                                            <li key={i}>{b}</li>
                                        ))}
                                    </ul>
                                </div>
                            </Card>
                        ))}
                    </div>
                </section>

                {/* 2. Invited Talks & Podcasts */}
                <section
                    id="speaking"
                    aria-hidden={!isVisible("speaking")}
                    className={isVisible("speaking") ? "scroll-mt-32" : "hidden"}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <Mic className="h-8 w-8 text-primary" />
                        <h2 className="text-3xl font-bold">
                            Invited Talks
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {speakingItems.map((item) => (
                            <MediaFeatureCard key={item.title} item={item} />
                        ))}
                    </div>
                </section>

                {/* 3. Press, Features & Panels */}
                <section
                    id="media"
                    aria-hidden={!isVisible("media")}
                    className={isVisible("media") ? "scroll-mt-32" : "hidden"}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <Newspaper className="h-8 w-8 text-primary" />
                        <h2 className="text-3xl font-bold">
                            Press, Features &amp; Panels
                        </h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {mediaItems.map((item) => (
                            <MediaFeatureCard key={item.title} item={item} />
                        ))}
                    </div>
                </section>

                {/* 4. Community Leadership & Honors */}
                <section
                    id="leadership"
                    aria-hidden={!isVisible("leadership")}
                    className={isVisible("leadership") ? "scroll-mt-32" : "hidden"}
                >
                    <div className="flex items-center gap-3 mb-8">
                        <Trophy className="h-8 w-8 text-primary" />
                        <h2 className="text-3xl font-bold">
                            Community Leadership &amp; Honors
                        </h2>
                    </div>

                    <Card
                        id="president"
                        className="bg-slate-900/50 border-slate-800 flex flex-col md:flex-row items-center md:items-start gap-6 p-6 mb-6 scroll-mt-36"
                    >
                        <div className="relative w-full md:w-1/3 aspect-video rounded-lg overflow-hidden flex-shrink-0">
                            <NextImage
                                src="/involvements/cptc.jpg"
                                alt="Drexel Cyberdragons competitive security team"
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="flex-grow text-center md:text-left">
                            <CardTitle className="text-xl">
                                President, Drexel Cyberdragons
                            </CardTitle>
                            <CardDescription className="text-lg">
                                Drexel University Cybersecurity Club, 2022 - 2023
                            </CardDescription>
                            <ul className="list-disc pl-5 mt-2 space-y-1 text-muted-foreground text-lg text-left">
                                <li>
                                    Led and scaled Drexel&apos;s student cybersecurity organization to over 500 members, focusing on three core pillars: education, hands-on learning, and industry networking.
                                </li>
                                <li>
                                    Directed an annual calendar of 60+ events, including technical workshops, competitive CTF training, and guest lectures from industry professionals to build practical, real-world skills.
                                </li>
                                <li>
                                    Constructed a cybersecurity lab using Proxmox, Kali Linux, and vulnerable machines on recycled servers to provide a safe environment for learning and experimentation.
                                </li>
                                <li>
                                    Managed executive operations, including budgeting and scheduling, while leading the club&apos;s competitive team to a regional championship victory.
                                </li>
                            </ul>
                        </div>
                    </Card>

                    <div
                        id="honors"
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 scroll-mt-36"
                    >
                        {honorsItems.map((item) => {
                            const Icon = item.icon
                            const card = (
                                <Card
                                    className={`bg-slate-900/50 border-slate-800 h-full ${
                                        item.link
                                            ? "group transition-all hover:shadow-xl hover:-translate-y-1"
                                            : ""
                                    }`}
                                >
                                    <CardHeader className="flex flex-row items-center gap-4">
                                        <Icon className="h-8 w-8 text-amber-400 flex-shrink-0" />
                                        <div>
                                            <CardTitle className="text-xl">
                                                {item.title}
                                            </CardTitle>
                                            <CardDescription className="text-lg">
                                                {item.organization}
                                            </CardDescription>
                                        </div>
                                    </CardHeader>
                                </Card>
                            )

                            return item.link ? (
                                <a
                                    key={item.title}
                                    href={item.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    {card}
                                </a>
                            ) : (
                                <div key={item.title}>{card}</div>
                            )
                        })}
                    </div>
                </section>
            </div>
        </>
    )
}
