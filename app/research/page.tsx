import React from "react"
import NextImage from "next/image"
import Link from "next/link"
import { Feather, ExternalLink } from "lucide-react"
import SectionHeading from "@/components/section-heading"
import { Button } from "@/components/ui/button"
import TextWithLinks from "@/components/text-with-links"
import { createPageMetadata } from "@/lib/metadata"

const PAGE_SUBTITLE =
    "My peer-reviewed papers, publications, and research contributions."

export const metadata = createPageMetadata({
    title: "Research",
    description: PAGE_SUBTITLE,
    path: "/research/",
})

const researchContribution = {
    id: "deepmind-2025",
    title: "A Framework for Evaluating Emerging Cyberattack Capabilities of AI",
    venue: "Google DeepMind",
    date: "2025 · arXiv:2503.11917",
    role: "Acknowledged by the authors for foundational contributions, including the primary research and data collection used to develop the evaluation framework.",
    description:
        "This research from Google DeepMind introduces a framework for systematically evaluating the emerging cyberattack capabilities of advanced AI models. Addressing the limitations of ad-hoc testing, the framework models the end-to-end cyberattack chain to identify 'bottlenecks' - the phases most susceptible to AI-driven disruption. By analyzing over 12,000 real-world incidents, the study concludes that current AI primarily enhances attacker speed and scale rather than creating novel capabilities, helping defenders prioritize mitigations where AI meaningfully accelerates real-world attacks.",
    link: "https://arxiv.org/pdf/2503.11917",
    award: "⭐ Featured Contribution",
    imageUrl: "/publications/deepmind.webp",
}

const authoredPublications = [
    {
        id: "acm-aiccc-2024",
        title: "Malware Detection in Cloud Native Environments",
        venue: "ACM Artificial Intelligence and Cloud Computing Conference (AICCC) 2024",
        date: "2024 · DOI: 10.1145/3719384.3719465",
        authors: [
            "Brian S. Mitchell",
            "Ansh Chandnani",
            "John Carter",
            "Danai Roumelioti",
            "Spiros Mancoridis",
        ],
        description:
            "Modern cloud-native environments are incredibly dynamic, making them a significant blind spot for traditional security monitoring. To address this, we introduced a novel approach to behavioral malware detection. We engineered a custom tool, [sysmonitor-ebpf](/projects/#sysmonitor-ebpf), using eBPF to collect high-fidelity system call data directly from the Linux kernel across entire container clusters. By training machine learning models on this data, our system learned to distinguish normal operational behavior from malicious activity, allowing it to detect high-profile remote code execution (RCE) attacks with promising accuracy. I later revisited this architecture from an offensive perspective in [Evading eBPF-Based EDRs](/compendium/evading-ebpf-based-edrs/).",
        link: "https://dl.acm.org/doi/pdf/10.1145/3719384.3719465",
        awards: [],
        imageUrl: "/publications/acm.png",
    },
    {
        id: "ala-2022",
        title: "Algorithms: Decoding Bias in Messages",
        venue: "Media Literacy for Justice · American Library Association",
        date: "2022 · ISBN: 978-0-8389-4892-7",
        authors: ["Ansh Chandnani", "Denise E. Agosto"],
        description:
            "As our world becomes increasingly automated, we must ask a critical question: how do we account for the human biases embedded in our algorithms? In this book chapter, Dr. Agosto and I explore how 'algorithmic literacy' is a fundamental aspect of modern media literacy. We break down how automated systems can absorb and amplify existing prejudices, leading to discriminatory outcomes and polarizing echo chambers. The piece serves as a call to action for readers to critically question the invisible forces shaping their digital world and to understand how this technology impacts the pursuit of social justice. This collaboration began after Dr. Agosto adopted my freshman essay on [Surveillance Capitalism](/compendium/surveillance-capitalism/) as required reading for her INFO 215 syllabus.",
        link: "https://alastore.ala.org/ml4j",
        awards: [],
        imageUrl: "/publications/ala.webp",
    },
    {
        id: "iccws-2021",
        title: "Ontology Modelling of Industrial Control System Ethical Hacking",
        venue: "16th International Conference on Cyber Warfare and Security (ICCWS) 2021",
        date: "2021 · NSF PAR: 10327905",
        authors: [
            "Thomas Heverin",
            "Ansh Chandnani",
            "Cate Lopez",
            "Nirav Brahmbhatt",
        ],
        description:
            "Ethical hacking of critical infrastructure, like power grids and manufacturing plants, is incredibly complex. Security professionals face a massive challenge in connecting disparate information from numerous sources, from unique software versions and protocols to specific vulnerabilities and known exploits. In this paper, we proposed a novel solution to automate this process. We designed and built a cybersecurity ontology, a knowledge graph that models the domain of industrial control systems (ICS). By representing this complex data semantically, our model allows an ethical hacker to run a single query and instantly see the connections between a piece of software, its vulnerabilities, and available exploits, streamlining a task that previously required hours of manual research. This work lays the foundation for a new generation of automated tools to help secure our most critical systems and inspired [my senior design project](/projects/#claros), which won Drexel's Best Cybersecurity Senior Design Project award.",
        link: "https://par.nsf.gov/servlets/purl/10327905",
        awards: [
            "🏆 Best Presentation, Stanford Research Conference 2021",
            "📄 Presented at Harvard National Collegiate Research Conference 2020",
        ],
        // Original raster preserved at "/publications/iccws.jpeg"
        imageUrl: "/publications/iccws.svg",
    },
]

const researchJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Research & Publications by Ansh Chandnani",
    itemListElement: authoredPublications.map((pub, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        item: {
            "@type": "ScholarlyArticle",
            headline: pub.title,
            datePublished: pub.date.slice(0, 4),
            url: pub.link,
            author: pub.authors.map((name) => ({ "@type": "Person", name })),
            isPartOf: { "@type": "PublicationEvent", name: pub.venue },
        },
    })),
}

export default function ResearchPage() {
    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-16">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(researchJsonLd).replace(/</g, "\\u003c"),
                }}
            />

            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center text-center gap-4">
                    <Feather className="h-12 w-12 text-primary" />
                    <SectionHeading
                        title="Research & Publications"
                        subtitle={PAGE_SUBTITLE}
                    />
                </div>

                <div className="max-w-5xl mx-auto space-y-16">
                    {/* Featured Contribution */}
                    <div>
                        <h2 className="text-3xl font-bold mb-8 text-center lg:text-left">
                            Featured Contribution
                        </h2>
                        <div
                            id={researchContribution.id}
                            className="flex flex-col lg:flex-row lg:gap-8 scroll-mt-36"
                        >
                            <div className="lg:w-1/3 flex-shrink-0 mb-4 lg:mb-0">
                                <div className="relative aspect-video overflow-hidden rounded-lg mb-4 border border-border">
                                    <NextImage
                                        src={researchContribution.imageUrl}
                                        alt={`Thumbnail for ${researchContribution.title}`}
                                        fill
                                        className="object-cover"
                                    />
                                </div>
                                <p className="font-semibold text-primary">
                                    {researchContribution.venue}
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    {researchContribution.date}
                                </p>
                                {researchContribution.award && (
                                    <p className="text-amber-400 text-sm font-medium mt-2">
                                        {researchContribution.award}
                                    </p>
                                )}
                                <Button asChild variant="outline" size="sm" className="mt-4">
                                    <Link
                                        href={researchContribution.link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2"
                                    >
                                        Read Publication <ExternalLink className="h-4 w-4" />
                                    </Link>
                                </Button>
                            </div>
                            <div className="flex-grow">
                                <h3 className="text-2xl font-bold mb-1">
                                    {researchContribution.title}
                                </h3>
                                <p className="text-muted-foreground italic mb-4">
                                    {researchContribution.role}
                                </p>
                                <p className="text-lg">
                                    <TextWithLinks text={researchContribution.description} />
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Authorships */}
                    <div>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
                            <h2 className="text-3xl font-bold text-center lg:text-left">
                                Authorships
                            </h2>
                            <div className="flex justify-center sm:justify-end">
                                <Button asChild variant="outline" size="sm">
                                    <a
                                        href="https://scholar.google.com/citations?user=NL8EffQAAAAJ&hl=en"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-2"
                                    >
                                        Google Scholar <ExternalLink className="h-4 w-4" />
                                    </a>
                                </Button>
                            </div>
                        </div>

                        <div className="space-y-16">
                            {authoredPublications.map((item) => (
                                <div
                                    key={item.id}
                                    id={item.id}
                                    className="flex flex-col lg:flex-row lg:gap-8 scroll-mt-36"
                                >
                                    <div className="lg:w-1/3 flex-shrink-0 mb-4 lg:mb-0">
                                        <div className="relative aspect-video overflow-hidden rounded-lg mb-4 border border-border">
                                            <NextImage
                                                src={item.imageUrl}
                                                alt={`Thumbnail for ${item.title}`}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                        <p className="font-semibold text-primary">
                                            {item.venue}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {item.date}
                                        </p>
                                        {item.awards.length > 0 && (
                                            <div className="mt-2 space-y-1">
                                                {item.awards.map((award) => (
                                                    <p
                                                        key={award}
                                                        className="text-amber-400 text-sm font-medium"
                                                    >
                                                        {award}
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                        <Button asChild variant="outline" size="sm" className="mt-4">
                                            <Link
                                                href={item.link}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="flex items-center gap-2"
                                            >
                                                Read Publication <ExternalLink className="h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </div>
                                    <div className="flex-grow">
                                        <h3 className="text-2xl font-bold mb-1">{item.title}</h3>
                                        <p className="text-muted-foreground italic mb-4">
                                            {item.authors.map((author, i) => (
                                                <React.Fragment key={author}>
                                                    {i > 0 && ", "}
                                                    <span
                                                        className={
                                                            author === "Ansh Chandnani"
                                                                ? "font-semibold text-emerald-400"
                                                                : ""
                                                        }
                                                    >
                                                        {author}
                                                    </span>
                                                </React.Fragment>
                                            ))}
                                        </p>
                                        <p className="text-lg text-foreground">
                                            <TextWithLinks text={item.description} />
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </main>
    )
}
