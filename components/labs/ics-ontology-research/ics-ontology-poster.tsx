"use client"

import React, { useState, useEffect, useCallback } from "react"
import NextImage from "next/image"
import Link from "next/link"
import {
    ArrowLeft,
    CheckCircle2,
    Copy,
    Check,
    Maximize2,
    X,
    ZoomIn,
    ZoomOut,
} from "lucide-react"
import InlineLink from "@/components/inline-link"

interface LightboxImage {
    src: string
    alt: string
    caption: string
    width: number
    height: number
    darkCanvas?: boolean
}

interface SparqlExample {
    id: string
    query: string
    output: LightboxImage
}

const POC_GRAPH_IMAGE: LightboxImage = {
    src: "/labs/ics-ontology-research/poc-webctrl-ontology.png",
    alt: "RDF/OWL ontology graph modeling WebCTRL 6.5 running on BACnet port 47808, linking ICS functions, CVEs, Exploit-DB entries, default credentials, CWE-125, and CAPEC attack patterns",
    caption: "Information used to Hack WebCTRL 6.5 running on the BACnet Protocol",
    width: 3200,
    height: 578,
    darkCanvas: true,
}

const SPARQL_EXAMPLES: SparqlExample[] = [
    {
        id: "network-low-complexity",
        query: `SELECT ?CVE ?AttackVector ?AttackComplexity
WHERE {
\t?CVE ics:AttackComplexity ?AttackComplexity .
\t?CVE ics:AttackVector ?AttackVector .
\tFILTER(?AttackVector = "Network" && ?AttackComplexity = "Low")
}`,
        output: {
            src: "/labs/ics-ontology-research/sparql-output-network-low.png",
            alt: "SPARQL query output table listing CVE-2017-9640, CVE-2016-5795, CVE-2018-8819, and CVE-2019-12480 with AttackVector Network and AttackComplexity Low",
            caption:
                "Which vulnerabilities have 'Low' Attack Complexity and can be hacked across networks?",
            width: 762,
            height: 190,
            darkCanvas: false,
        },
    },
    {
        id: "exploit-impact-functions",
        query: `SELECT ?Vulnerability ?Exploit_Name ?Function 
WHERE { 
\t?Software ics:hasVulnerability ?Vulnerability . 
\t?Software ics:hasFunction ?Function . 
\t?Vulnerability ics:isExploitedBy ?Exploit . 
\t?Exploit ics:exploitName ?Exploit_Name . 
} 
ORDER BY ?Function DESC(?Vulnerability)`,
        output: {
            src: "/labs/ics-ontology-research/sparql-output-exploit-impact.png",
            alt: "SPARQL query output table mapping CVE-2017-9644 and CVE-2017-9640 to Automated Logic WebCTRL exploits and impacted ICS functions controlsSecurity, displaysFloorPlan, controlsCooling, and controlsHeating",
            caption:
                "Display the name of exploits for vulnerabilities and what functions could be impacted in the network.",
            width: 1214,
            height: 298,
            darkCanvas: false,
        },
    },
]

const SPARQL_TOKEN_REGEX =
    /(\b(?:SELECT|WHERE|FILTER|ORDER BY|DESC|ASC|PREFIX|OPTIONAL|DISTINCT)\b|\?[A-Za-z_][A-Za-z0-9_]*|ics:[A-Za-z_][A-Za-z0-9_]*|"[^"]*")/g

function highlightSparqlLine(line: string): React.ReactNode[] {
    const parts: React.ReactNode[] = []
    let lastIndex = 0
    let match: RegExpExecArray | null
    SPARQL_TOKEN_REGEX.lastIndex = 0

    while ((match = SPARQL_TOKEN_REGEX.exec(line)) !== null) {
        if (match.index > lastIndex) {
            parts.push(line.slice(lastIndex, match.index))
        }
        const token = match[0]
        let cls = "text-slate-200"
        if (token.startsWith("?")) {
            cls = "text-sky-300"
        } else if (token.startsWith("ics:")) {
            cls = "text-emerald-300"
        } else if (token.startsWith('"')) {
            cls = "text-amber-300"
        } else {
            cls = "text-rose-300 font-semibold"
        }
        parts.push(
            <span key={match.index} className={cls}>
                {token}
            </span>
        )
        lastIndex = match.index + token.length
    }

    if (lastIndex < line.length) {
        parts.push(line.slice(lastIndex))
    }

    return parts
}

function SparqlCodeCard({ query }: { query: string }) {
    const [copied, setCopied] = useState(false)

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(query)
            setCopied(true)
            setTimeout(() => setCopied(false), 1800)
        } catch {
            // Clipboard unavailable in restricted context
        }
    }

    const lines = query.split("\n")

    return (
        <div className="rounded-xl border border-slate-800/80 bg-slate-950/70 backdrop-blur-sm shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-slate-900/60 border-b border-slate-800/80 text-xs font-mono text-slate-400">
                <span className="font-semibold text-slate-400 tracking-wider uppercase text-[11px]">
                    SPARQL
                </span>
                <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800/60 border border-slate-800/60 hover:border-slate-700/80 transition-all cursor-pointer"
                    aria-label="Copy SPARQL query to clipboard"
                >
                    {copied ? (
                        <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="font-sans text-emerald-400">Copied</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="font-sans">Copy</span>
                        </>
                    )}
                </button>
            </div>
            <div className="p-4 text-sm font-mono overflow-x-auto leading-relaxed text-slate-300">
                <pre className="m-0">
                    <code>
                        {lines.map((line, i) => (
                            <React.Fragment key={i}>
                                {highlightSparqlLine(line.replace(/\t/g, "  "))}
                                {i < lines.length - 1 && "\n"}
                            </React.Fragment>
                        ))}
                    </code>
                </pre>
            </div>
        </div>
    )
}

export default function IcsOntologyPoster() {
    const [activeLightbox, setActiveLightbox] = useState<LightboxImage | null>(null)
    const [actualSize, setActualSize] = useState(false)

    const closeLightbox = useCallback(() => {
        setActiveLightbox(null)
        setActualSize(false)
    }, [])

    const openLightbox = useCallback((img: LightboxImage) => {
        setActiveLightbox(img)
        setActualSize(false)
    }, [])

    useEffect(() => {
        if (!activeLightbox) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") closeLightbox()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [activeLightbox, closeLightbox])

    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-20">
            <article className="w-full max-w-[220rem] mx-auto px-4 sm:px-6 md:px-8 lg:px-14 xl:px-20 2xl:px-24 space-y-10 xl:space-y-14">
                {/* Top Navigation & Provenance Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
                    <Link
                        href="/service/#speaking"
                        className="inline-flex items-center gap-1.5 hover:text-white transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to Service
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                        <span>
                            Follow-up:{" "}
                            <InlineLink href="/research/#iccws-2021">
                                ICCWS 2021 Paper
                            </InlineLink>
                        </span>
                        <span className="text-slate-700" aria-hidden="true">
                            •
                        </span>
                        <InlineLink href="/projects/#claros">Claros Engine</InlineLink>
                    </div>
                </div>

                {/* Poster Masthead */}
                <header className="pb-8 border-b border-slate-800/80">
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight text-slate-100 mb-3 leading-tight">
                        Securing Industrial Control Systems using Ontologies
                    </h1>
                    <p className="text-base text-slate-400 italic">
                        By{" "}
                        <InlineLink href="/" showArrow={false}>
                            Ansh
                        </InlineLink>{" "}
                        (Mentor: Dr. Thomas Heverin)
                    </p>
                </header>

                {/* Central Research Question & Thesis */}
                <section
                    aria-label="Research Question"
                    className="rounded-xl border border-slate-800/90 bg-slate-900/50 p-6 md:p-8 shadow-sm"
                >
                    <h2 className="text-xl md:text-2xl font-semibold text-slate-100 leading-relaxed">
                        Is it possible to collect, organize, and systemically retrieve
                        information used to hack{" "}
                        <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            Industrial Control Systems
                        </span>
                        ?
                    </h2>
                    <p className="mt-4 flex flex-wrap items-center gap-2.5 text-lg md:text-xl text-slate-200">
                        <CheckCircle2
                            className="h-5 w-5 text-emerald-400 flex-shrink-0"
                            aria-hidden="true"
                        />
                        <span>
                            Yes. Let&apos;s use{" "}
                            <span className="inline-block px-2 py-0.5 rounded-md bg-rose-500/15 text-rose-300 border border-rose-500/30 underline decoration-rose-400/60 underline-offset-4 font-medium">
                                Ontologies
                            </span>
                            .
                        </span>
                    </p>
                </section>

                {/* 3-Column Conceptual Pillars (matching Notion's 0.333 : 0.375 : 0.292 ratios) */}
                <section
                    aria-label="Core Concepts"
                    className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 2xl:gap-10"
                >
                    <div className="lg:col-span-4 rounded-xl border border-slate-800/80 bg-slate-900/40 p-6 xl:p-8 flex flex-col">
                        <h3 className="text-xl font-semibold text-slate-100 mb-4 leading-snug">
                            What are{" "}
                            <span className="inline-block whitespace-nowrap px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                                Ontologies
                            </span>
                            ?
                        </h3>
                        <p className="text-lg text-slate-300 leading-relaxed">
                            Ontologies are a way to represent information (usually in the
                            form of graphs). Each node of the graph represents an entity and
                            each line represents a relation between different entities.
                        </p>
                        <p className="mt-3 text-base text-slate-400 leading-relaxed">
                            Alt.{" "}
                            <em>
                                Ontologies are formal representations of concepts, relations,
                                and individuals in a graphical manner.
                            </em>
                        </p>
                    </div>

                    <div className="lg:col-span-5 rounded-xl border border-slate-800/80 bg-slate-900/40 p-6 xl:p-8 flex flex-col">
                        <h3 className="text-xl font-semibold text-slate-100 mb-4 leading-snug">
                            What are{" "}
                            <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                                Industrial Control Systems
                            </span>
                            ?
                        </h3>
                        <ul className="list-disc pl-5 space-y-2.5 text-lg text-slate-300 leading-relaxed">
                            <li>
                                Industrial Control Systems (ICS) are systems that can be used
                                to control physical infrastructures like security systems,
                                power plants, electrical grids, and HVAC systems.
                            </li>
                            <li>
                                The exploitation of these devices can lead to the loss of
                                valuable infrastructure, financial impact, disruption to
                                business operations, and even loss of life.
                            </li>
                        </ul>
                    </div>

                    <div className="lg:col-span-3 rounded-xl border border-slate-800/80 bg-slate-900/40 p-6 xl:p-8 flex flex-col">
                        <h3 className="text-xl font-semibold text-slate-100 mb-4 leading-snug">
                            What is{" "}
                            <span className="inline-block whitespace-nowrap px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                                Ethical Hacking
                            </span>
                            ?
                        </h3>
                        <p className="text-lg text-slate-300 leading-relaxed">
                            Ethical Hacking is the practice of emulating a malicious actor
                            and penetrating systems, servers, or hosts with the intention of
                            finding new vulnerabilities and patching them.
                        </p>
                    </div>
                </section>

                {/* Proof of Concept */}
                <section
                    id="proof-of-concept"
                    className="border-t border-slate-800/80 pt-10 scroll-mt-24"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                        <h2 className="text-2xl md:text-3xl font-bold text-slate-100">
                            Proof of Concept
                        </h2>
                        <button
                            type="button"
                            onClick={() => openLightbox(POC_GRAPH_IMAGE)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 transition-colors"
                        >
                            <Maximize2 className="w-3.5 h-3.5" />
                            Expand Full Graph
                        </button>
                    </div>

                    <figure className="rounded-xl border border-slate-800 overflow-hidden bg-slate-900/40 shadow-md">
                        <button
                            type="button"
                            onClick={() => openLightbox(POC_GRAPH_IMAGE)}
                            className="group relative block w-full bg-[#303030] p-2 sm:p-4 cursor-zoom-in text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                            aria-label="Open full-resolution WebCTRL 6.5 ontology graph"
                        >
                            <NextImage
                                src={POC_GRAPH_IMAGE.src}
                                alt={POC_GRAPH_IMAGE.alt}
                                width={POC_GRAPH_IMAGE.width}
                                height={POC_GRAPH_IMAGE.height}
                                className="w-full h-auto rounded transition-opacity group-hover:opacity-95"
                                priority
                            />
                        </button>
                        <figcaption className="px-4 py-3 border-t border-slate-800/80 text-sm text-slate-400 flex flex-wrap items-center justify-between gap-2">
                            <span>{POC_GRAPH_IMAGE.caption}</span>
                            <span className="text-xs text-slate-500 font-mono">
                                Click diagram to zoom &amp; pan
                            </span>
                        </figcaption>
                    </figure>
                </section>

                {/* Methodology */}
                <section
                    id="methodology"
                    className="border-t border-slate-800/80 pt-10 scroll-mt-24"
                >
                    <h2 className="text-2xl md:text-3xl font-bold text-slate-100 mb-4">
                        Methodology
                    </h2>
                    <ul className="list-disc pl-5 space-y-2.5 text-lg text-slate-300 leading-relaxed mb-8">
                        <li>
                            Using{" "}
                            <InlineLink href="https://protege.stanford.edu">
                                Protege
                            </InlineLink>
                            , we developed our own ontology that links data about hacking ICS
                            in a semantic manner i.e. subject <em>predicate object</em>
                        </li>
                        <li>
                            Through{" "}
                            <InlineLink href="https://www.w3.org/TR/rdf-sparql-query/">
                                SPARQL Queries
                            </InlineLink>{" "}
                            we organized information as knowledge about particular systems,
                            exploits, vulnerabilities, and technologies
                        </li>
                    </ul>

                    {/* Desktop 50/50 Column Headers */}
                    <div className="hidden lg:grid lg:grid-cols-2 lg:gap-8 xl:gap-12 mb-4">
                        <h3 className="text-xl font-semibold text-slate-100">
                            SPARQL Queries
                        </h3>
                        <h3 className="text-xl font-semibold text-slate-100">Output</h3>
                    </div>

                    {/* Paired Query -> Output Rows */}
                    <div className="space-y-8 xl:space-y-10">
                        {SPARQL_EXAMPLES.map((example, idx) => (
                            <div
                                key={example.id}
                                className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 xl:gap-12 items-start"
                            >
                                <div>
                                    <h3 className="lg:hidden text-lg font-semibold text-slate-100 mb-3">
                                        SPARQL Query {idx + 1}
                                    </h3>
                                    <SparqlCodeCard query={example.query} />
                                </div>
                                <div>
                                    <h3 className="lg:hidden text-lg font-semibold text-slate-100 mb-3">
                                        Output {idx + 1}
                                    </h3>
                                    <figure className="rounded-xl border border-slate-800/90 overflow-hidden bg-slate-900/40 shadow-sm">
                                        <button
                                            type="button"
                                            onClick={() => openLightbox(example.output)}
                                            className="group block w-full bg-white p-3 cursor-zoom-in focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                                            aria-label={`Expand output screenshot for query ${idx + 1}`}
                                        >
                                            <NextImage
                                                src={example.output.src}
                                                alt={example.output.alt}
                                                width={example.output.width}
                                                height={example.output.height}
                                                className="w-full h-auto transition-opacity group-hover:opacity-95"
                                            />
                                        </button>
                                        <figcaption className="px-4 py-3 border-t border-slate-800/80 text-sm text-slate-400 leading-relaxed">
                                            {example.output.caption}
                                        </figcaption>
                                    </figure>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            </article>

            {/* Fullscreen Zoom/Pan Lightbox Modal */}
            {activeLightbox && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label={activeLightbox.caption}
                    className="fixed inset-0 z-[70] bg-slate-950/90 backdrop-blur-sm flex flex-col p-4 md:p-6"
                    onClick={closeLightbox}
                >
                    <div
                        className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-3 border-b border-slate-800"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <p className="text-sm text-slate-200 font-medium">
                            {activeLightbox.caption}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setActualSize((prev) => !prev)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
                            >
                                {actualSize ? (
                                    <>
                                        <ZoomOut className="w-3.5 h-3.5" />
                                        Fit Screen
                                    </>
                                ) : (
                                    <>
                                        <ZoomIn className="w-3.5 h-3.5" />
                                        Actual Size (Pan)
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={closeLightbox}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-800 transition-colors"
                                aria-label="Close expanded view"
                            >
                                <X className="w-4 h-4" />
                                Close
                            </button>
                        </div>
                    </div>

                    <div
                        className="flex-1 overflow-auto flex items-center justify-center rounded-xl border border-slate-800 p-4"
                        style={{
                            backgroundColor: activeLightbox.darkCanvas
                                ? "#303030"
                                : "#ffffff",
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <NextImage
                            src={activeLightbox.src}
                            alt={activeLightbox.alt}
                            width={activeLightbox.width}
                            height={activeLightbox.height}
                            className={
                                actualSize
                                    ? "max-w-none h-auto"
                                    : "max-w-full max-h-[78vh] w-auto h-auto object-contain"
                            }
                        />
                    </div>
                </div>
            )}
        </main>
    )
}
