import NextImage from "next/image"
import Link from "next/link"
import { Code, ExternalLink, Play } from "lucide-react"
import SectionHeading from "@/components/section-heading"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import TextWithLinks from "@/components/text-with-links"
import { createPageMetadata } from "@/lib/metadata"

const PAGE_SUBTITLE =
    "A selection of my most impactful projects, from research prototypes to community infrastructure."

export const metadata = createPageMetadata({
    title: "Projects",
    description: PAGE_SUBTITLE,
    path: "/projects/",
})

interface ProjectItem {
    id: string
    name: string
    tagline: string
    problem: string
    myRole: string
    keyFeatures: string[]
    techStack: string[]
    impact: string
    links: {
        github?: string
        demo?: string
    }
    visual: string
}

const projectsData: ProjectItem[] = [
    {
        id: "maple-tree-visualizer",
        name: "Linux Maple Tree Visualizer",
        tagline:
            "An interactive systems visualizer for the Linux 6.1+ kernel Maple Tree data structure and virtual memory subsystem.",
        problem:
            "Linux 6.1 replaced the traditional red-black tree with the Maple Tree for managing virtual memory areas (VMAs). While it improves lockless read performance, understanding how range-based B-trees balance, split, and update in memory can be challenging without a visual way to step through each operation.",
        myRole:
            "I designed and built the visualizer, implementing the range-based B-tree logic in TypeScript, building the interactive D3.js canvas, and creating step-by-step walkthroughs to make kernel memory management concepts easier to explore.",
        keyFeatures: [
            "Simulates Linux 6.1+ kernel VMA management (lib/maple_tree.c, mm/mmap.c) with B* sibling balancing, cascading RCU splits, and hole-punching.",
            "Features 12 interactive scenarios demonstrating demand paging, ASLR 48-bit address sparsity, W^X JIT lifecycles, and CVE-2017-1000364 Stack Clash protection.",
            "Hardware-accelerated D3.js SVG canvas with continuous auto-centering, dynamic 48-bit node sizing, time-travel scrubbing, and real-time kernel telemetry.",
        ],
        techStack: [
            "TypeScript",
            "D3.js",
            "React",
            "Next.js",
            "Linux Kernel MM",
            "B-Trees",
        ],
        impact:
            "Tracing how Linux 6.1+ splits, balances, and punches holes across 48-bit virtual address spaces purely from lib/maple_tree.c is notoriously opaque. This simulator bridges kernel source code and live address-space behavior - helping security researchers, kernel engineers, and students reason about VMA layouts, page faults, and exploit mitigations like 48-bit ASLR, W^X, and Stack Clash guard pages.",
        links: {
            demo: "/labs/maple-tree-visualizer/",
        },
        visual: "/projects/maple-tree.svg",
    },
    {
        id: "an-sh",
        name: "an.sh",
        tagline:
            "An agent-native terminal workflow and session orchestration environment built to eliminate context rot.",
        problem:
            "Working alongside multiple concurrent AI coding agents quickly breaks traditional terminal setups - conversations get lost across reboots, context rots across branches, and switching between local workstations and remote SSH hosts introduces constant friction.",
        myRole:
            "Named after a professor's joke that my name is technically the 'an' shell, I built and maintain this environment as my daily-driver workflow for collaborating with AI agents at speed without losing context, conversations, or operational security.",
        keyFeatures: [
            "Includes spidey, a zero-dependency, zero-network static Go binary that hooks into agent lifecycles to index conversation IDs, switch workstreams via fzf, and lazily resume sessions across Tmux and reboots.",
            "Co-editing-safe Neovim and multiplexer stack (Tmux & air-gapped Herdr) with disk-mtime autosave guards, zero-script OSC 52 clipboard sync over SSH, and a 3-gear AST/LSP review pipeline (difftastic, diffview.nvim, gh-dash).",
            "Modular GNU Stow architecture separating personal workstation and locked-down work/SSH profiles, paired with an O(1) Jujutsu (jj) and async Git prompt engineered for large monorepos.",
        ],
        techStack: [
            "Go",
            "Zsh",
            "Neovim (Lua)",
            "Tmux",
            "Jujutsu (jj)",
            "GNU Stow",
            "gVisor",
        ],
        impact:
            "Turns multi-agent development from chaotic tab-juggling into a deterministic, keyboard-driven workflow - preserving conversation state, context continuity, and code-review rigor across every local and remote machine I use.",
        links: {
            github: "https://github.com/mrdebator/an.sh",
        },
        visual: "/projects/an-sh.svg",
    },
    {
        id: "sysmonitor-ebpf",
        name: "sysmonitor-ebpf",
        tagline:
            "A high-performance, kernel-level data collection utility for cloud-native environments.",
        problem:
            "Traditional 'sidecar' monitoring in container deployments can be cumbersome and resource-intensive. We needed a more efficient way to gain deep visibility for threat detection.",
        myRole:
            "As a key research contributor, I co-designed the monitor, developed the kernel-level network logging module using C and eBPF, and orchestrated the vulnerable cloud-native environments for testing and validation.",
        keyFeatures: [
            "Deploys at the hypervisor level, providing namespace-aware monitoring without per-container configuration.",
            "Uses eBPF and ring buffers for highly efficient, low-overhead data collection at the kernel level.",
            "Provides holistic visibility into both system calls and network events for robust threat detection.",
        ],
        techStack: ["Go", "C", "eBPF", "Docker", "Kubernetes"],
        impact:
            "This work, [published at ACM's AICCC in 2024](/research/#acm-aiccc-2024), presents a more efficient alternative to traditional sidecar monitoring and informed my research on [evading eBPF-based EDRs](/compendium/evading-ebpf-based-edrs/).",
        links: {
            github: "https://github.com/mrdebator/sysmonitor-ebpf",
        },
        visual: "/projects/sysmonitor.png",
    },
    {
        id: "claros",
        name: "Claros",
        tagline: "A query-driven knowledge graph and OSINT automation engine.",
        problem:
            "Open Source Intelligence (OSINT) is a time-consuming, manual process of following a trail of digital breadcrumbs. This tool automates the discovery and, more importantly, the connection of disparate security information.",
        myRole:
            "As Project Owner and Lead Developer, I built this tool from concept to deployment for my senior design project, based on my [previously published research](/research/#iccws-2021) at the International Conference on Cyber Warfare & Security (ICCWS).",
        keyFeatures: [
            "Parses Nmap scans to automatically discover related domains, vulnerabilities, and exploits.",
            "Constructs a semantic knowledge graph to reveal complex relationships between entities.",
            "Allows analysts to query the graph with SPARQL to accelerate the reconnaissance phase.",
        ],
        techStack: [
            "Python",
            "Pydantic",
            "Pandas",
            "Ontology/RDF",
            "SPARQL",
            "NVD API",
            "ExploitDB API",
        ],
        impact:
            "Claros transforms the manual process of OSINT into an automated workflow - bringing BloodHound-style graph-queryable attack paths to external OSINT and network reconnaissance.",
        links: {
            github: "https://github.com/mrdebator/claros",
        },
        visual: "/projects/claros.png",
    },
    {
        id: "cybersecurity-training-lab",
        name: "Cybersecurity Training Lab",
        tagline:
            "A custom, sandboxed lab environment for hands-on cybersecurity education.",
        problem:
            "Drexel's cybersecurity club, with over 500 members, lacked the dedicated infrastructure to safely practice offensive and defensive security techniques without risk to the university network.",
        myRole:
            "As [President of Drexel Cyberdragons](/service/#president), I designed and led the implementation of this critical infrastructure, including all network configuration, VLAN segmentation, and Proxmox-based virtual machine orchestration on recycled enterprise servers.",
        keyFeatures: [
            "Features VLAN-segmented networks to isolate vulnerable machines from attacker VMs and the campus network.",
            "Provides on-demand Kali Linux instances, removing hardware constraints for students and faculty.",
            "Accessible via a dedicated local Wi-Fi network for easy, VPN-free access during workshops.",
        ],
        techStack: ["Proxmox VE", "Linux", "UniFi Networking", "Tailscale"],
        impact:
            "This lab provided a secure, sandboxed environment that enabled 500+ students to safely practice and develop advanced skills in penetration testing, incident response, and systems administration.",
        links: {},
        visual: "/projects/server.jpg",
    },
]

export default function ProjectsPage() {
    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-16">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center text-center gap-4">
                    <Code className="h-12 w-12 text-primary" />
                    <SectionHeading
                        title="Projects"
                        subtitle={PAGE_SUBTITLE}
                    />
                </div>

                <div className="max-w-5xl mx-auto space-y-16">
                    {projectsData.map((project) => (
                        <div
                            key={project.id}
                            id={project.id}
                            className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start scroll-mt-36"
                        >
                            {/* Left Column: Visual & Links */}
                            <div className="lg:col-span-1">
                                <div
                                    className={`relative aspect-video rounded-lg overflow-hidden border border-border shadow-lg mb-4 ${
                                        project.visual.endsWith(".svg")
                                            ? "bg-slate-950"
                                            : "bg-white"
                                    }`}
                                >
                                    <NextImage
                                        src={project.visual}
                                        alt={`Visual for ${project.name}`}
                                        fill
                                        className="object-contain"
                                    />
                                </div>
                                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                                    {project.links.demo && (
                                        <Button asChild className="w-full sm:w-auto lg:w-full">
                                            <Link href={project.links.demo}>
                                                <Play className="h-4 w-4 mr-2 fill-current" /> Launch Interactive Visualizer
                                            </Link>
                                        </Button>
                                    )}
                                    {project.links.github && (
                                        <Button
                                            asChild
                                            variant={project.links.demo ? "outline" : "default"}
                                            className="w-full sm:w-auto lg:w-full"
                                        >
                                            <Link
                                                href={project.links.github}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                            >
                                                <ExternalLink className="h-4 w-4 mr-2" /> View on GitHub
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {/* Right Column: Details */}
                            <div className="lg:col-span-2">
                                <p className="text-foreground font-semibold">{project.tagline}</p>
                                <h2 className="text-3xl font-bold mt-1">{project.name}</h2>

                                <div className="mt-4 space-y-6 text-lg">
                                    <div>
                                        <h3 className="font-semibold mb-1">My Role</h3>
                                        <p className="text-muted-foreground">
                                            <TextWithLinks text={project.myRole} />
                                        </p>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1 text-foreground">
                                            Key Features
                                        </h3>
                                        <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                                            {project.keyFeatures.map((feature, i) => (
                                                <li key={i}>{feature}</li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1 text-foreground">
                                            Tech Stack
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {project.techStack.map((tech) => (
                                                <Badge
                                                    key={tech}
                                                    variant="secondary"
                                                    className="hover:bg-secondary cursor-default"
                                                >
                                                    {tech}
                                                </Badge>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold mb-1 text-foreground">
                                            Impact &amp; Significance
                                        </h3>
                                        <p className="text-muted-foreground">
                                            <TextWithLinks text={project.impact} />
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </main>
    )
}
