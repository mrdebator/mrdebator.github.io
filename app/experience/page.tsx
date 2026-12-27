import NextImage from "next/image"
import Link from "next/link"
import { Briefcase } from "lucide-react"
import SectionHeading from "@/components/section-heading"
import { createPageMetadata } from "@/lib/metadata"

const PAGE_SUBTITLE =
    "My professional journey and the roles that have shaped my career."

export const metadata = createPageMetadata({
    title: "Experience",
    description: PAGE_SUBTITLE,
    path: "/experience/",
})

const experienceData = [
    {
        companyName: "Google",
        location: "Sunnyvale, CA | Munich, DE | Zurich, CH",
        logo: "/logos/google.svg",
        companyUrl: "https://about.google/",
        positions: [
            {
                title: "Security Engineer, Offensive Security",
                period: "July 2023 - Present",
                description: [
                    "Strengthen the security posture of Google's Production, Corporate, and Cloud environments by identifying vulnerabilities and driving remediation through the design and execution of novel red team exercises.",
                    "Research and engineer Tactics, Techniques, and Procedures (TTPs) for hardware, firmware, and operating systems exploitation - including Direct Memory Access (DMA) attacks, Local Privilege Escalation (LPE), and Endpoint Detection & Response (EDR) evasion.",
                    "Architect, develop, and maintain custom red team exercise infrastructure, Command-and-Control (C2) frameworks, and Agentic Red Teaming capabilities for manual and autonomous assurance engineering.",
                    "Drive organization-level security improvements by authoring control effectiveness reports, strategic remediation efforts, system design reviews, and collaborating on cross-functional security initiatives to validate fleet-wide and open-source patches.",
                    "Mentored and guided an intern in validating Windows lateral movement and privilege escalation vectors, leading to improved Active Directory hygiene.",
                ],
            },
            {
                title: "Security Engineering Intern, Offensive Security",
                period: "June 2022 - September 2022",
                description: [
                    "Authored a comprehensive knowledge base on Google's corporate and production environments by synthesizing Open Source Intelligence (OSINT), enhancing the realism of red team operations.",
                    "Developed an automated OSINT pipeline and query-capable knowledge graph to analyze 1.4M+ systems, enabling rapid identification of high-value targets and potential foothold vectors into Google's production environment.",
                    "Identified insider risks to critical production infrastructure through a specialized penetration test, leading to a broader initiative for stronger credential hygiene.",
                ],
            },
            {
                title: "Security Engineering Intern, Threat Detection",
                period: "June 2021 - September 2021",
                description: [
                    "Designed and built an on-demand, platform-agnostic validation tool (Go, Docker, GCP) to standardize testing for Zeek-based threat detection automation, slashing the test cycle to under 60 seconds.",
                    "Contributed to corporate security by performing threat detection and log analysis for a task force focused on mitigating insider threats and policy violations.",
                ],
            },
        ],
    },
    {
        companyName: "Susquehanna International Group",
        location: "Bala Cynwyd, PA",
        logo: "/logos/sig.png",
        companyUrl: "https://sig.com/",
        positions: [
            {
                title: "Cybersecurity Coop, Firewall Services",
                period: "September 2020 - March 2021",
                description: [
                    "Automated firewall rule lookups by architecting a Python-based tool with custom APIs, significantly increasing operational efficiency for network security teams.",
                    "Managed and configured firewall rules across a global network of offices and high-frequency trading exchanges, ensuring secure and compliant network access for critical services.",
                    "Contributed to automation projects for firewall health monitoring and status alerting, directly supporting operational uptime of network infrastructure during trading hours.",
                ],
            },
        ],
    },
    {
        companyName: "STAR Scholars, Drexel University",
        location: "Philadelphia, PA",
        logo: "/logos/drexel.png",
        companyUrl: "https://drexel.edu/pennoni/urep/undergraduate-research/STAR-scholars/",
        positions: [
            {
                title: "Student Researcher",
                period: "July 2020 - September 2020",
                description: [
                    "Conducted research on leveraging ontologies & semantic graphs, with SPARQL queries, to create contextual representations of security information for Industrial Control Systems (ICS).",
                    "Developed an ontology using Protege to model threats, vulnerabilities, exploits, and critical security information.",
                ],
            },
        ],
    },
    {
        companyName: "Kyrion Technologies",
        location: "Kolkata, India",
        logo: "/logos/kyrion.jpeg",
        companyUrl: "https://kyrion.in",
        positions: [
            {
                title: "Cybersecurity Intern",
                period: "June 2019 - June 2019",
                description: [
                    "Worked on projects involving Password Cracking, Dictionary Attacks, Cross Site Scripting, etc.",
                    "Conducted cost analysis and presented vulnerability reports on widely used hashing algorithms.",
                    "Earned the Microsoft Training Association's Security Fundamentals certification.",
                ],
            },
        ],
    },
]

export default function ExperiencePage() {
    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-16">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center text-center gap-4">
                    <Briefcase className="h-12 w-12 text-primary" />
                    <SectionHeading
                        title="Work Experience"
                        subtitle={PAGE_SUBTITLE}
                    />
                </div>

                <div className="max-w-4xl mx-auto space-y-12">
                    {experienceData.map((job) => (
                        <div
                            key={job.companyName}
                            className="flex flex-col md:flex-row md:items-start md:gap-8"
                        >
                            <Link
                                href={job.companyUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-shrink-0 mx-auto md:mx-0"
                            >
                                <div className="relative w-32 h-32 md:w-28 md:h-28 rounded-full mb-4 md:mb-0 flex items-center justify-center bg-card border border-slate-800 shadow-md p-4 overflow-hidden transition-transform duration-200 hover:scale-110">
                                    <NextImage
                                        src={job.logo}
                                        alt={`${job.companyName} logo`}
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                            </Link>

                            <div className="flex-grow text-center md:text-left">
                                <h2 className="font-bold text-3xl">{job.companyName}</h2>
                                <p className="text-base text-muted-foreground">{job.location}</p>

                                <div className="mt-4 space-y-6">
                                    {job.positions.map((pos) => (
                                        <div key={pos.title}>
                                            <h3 className="font-semibold text-xl text-primary">
                                                {pos.title}
                                            </h3>
                                            <p className="text-base text-muted-foreground mb-2">
                                                {pos.period}
                                            </p>
                                            <ul className="list-disc pl-5 space-y-1 text-lg text-muted-foreground text-left">
                                                {pos.description.map((desc, idx) => (
                                                    <li key={idx}>{desc}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    )
}
