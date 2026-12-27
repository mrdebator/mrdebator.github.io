import Image from "next/image"
import { Gavel, Feather, Mic } from "lucide-react"
import { Button } from "@/components/ui/button"
import SocialLinks from "@/components/social-links"
import KineticRole from "@/components/kinetic-role"
import InlineLink from "@/components/inline-link"

// Toggle between "/AnshC.png" (Twin Peaks) and "/portrait.jpg" (studio)
const HERO_PORTRAIT = "/AnshC.png"

const careerHighlights = [
    {
        icon: Gavel,
        content: (
            <>
                Co-organize and <InlineLink href="/service/#judging">judge</InlineLink>{" "}
                BSides San Francisco&apos;s annual Capture-the-Flag (CTF) competition.
            </>
        ),
    },
    {
        icon: Feather,
        content: (
            <>
                Contributed foundational{" "}
                <InlineLink href="/research/">research</InlineLink> to Google
                DeepMind&apos;s AI cyberattack evaluation framework, co-authored kernel eBPF
                malware detection research at ACM AICCC, and first-authored an ALA book chapter on
                algorithmic bias.
            </>
        ),
    },
    {
        icon: Mic,
        content: (
            <>
                Presented research on evading eBPF and AI-powered EDRs at Red Team Summit 2025,
                alongside{" "}
                <InlineLink href="/service/#speaking">
                    guest lectures and research talks
                </InlineLink>{" "}
                at Northeastern, Stanford, and Harvard.
            </>
        ),
    },
]

export default function Home() {
    return (
        <main className="min-h-screen pt-6 md:pt-16 lg:pt-24 pb-16">
            <div className="container mx-auto px-4 flex flex-col items-center">
                <div className="mb-8 md:mb-10">
                    <div className="relative w-56 h-56 sm:w-64 sm:h-64 lg:w-72 lg:h-72 xl:w-80 xl:h-80 rounded-full overflow-hidden border-4 border-primary">
                        <Image
                            src={HERO_PORTRAIT}
                            alt="A portrait of Ansh Chandnani"
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>
                </div>

                <div className="mb-8 md:mb-10">
                    <SocialLinks />
                </div>

                <div className="w-full max-w-2xl space-y-6">
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                        Hi, I&apos;m <span className="text-emerald-400">Ansh</span> Chandnani
                    </h1>

                    <div className="h-8 text-xl text-muted-foreground">
                        a <KineticRole />
                    </div>

                    <p className="text-lg">
                        I&apos;m a Security Engineer on{" "}
                        <InlineLink
                            href="https://blog.google/technology/safety-security/meet-the-team-responsible-for-hacking-google/"
                            external
                        >
                            Google&apos;s Offensive Security team
                        </InlineLink>
                        . <br />
                        I research novel attack vectors, build bespoke adversary tooling, and run red team operations to{" "}
                        <InlineLink
                            href="https://cloud.google.com/transform/how-google-does-it-red-teaming-at-scale"
                            external
                        >
                            simulate real-world attacks
                        </InlineLink>
                        .
                    </p>

                    <div className="pt-1 text-left">
                        <ul className="space-y-4">
                            {careerHighlights.map((highlight, index) => (
                                <li key={index} className="flex items-start gap-4">
                                    <highlight.icon className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                                    <span className="text-lg">{highlight.content}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="flex flex-wrap gap-4 pt-2">
                        <Button
                            size="lg"
                            variant="default"
                            asChild
                            className="text-lg transition-colors hover:bg-transparent hover:text-white hover:border hover:border-white"
                        >
                            <a
                                href="/AnshC.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Resume
                            </a>
                        </Button>
                        <Button
                            size="lg"
                            variant="default"
                            asChild
                            className="text-lg transition-colors hover:bg-transparent hover:text-white hover:border hover:border-white"
                        >
                            <a
                                href="mailto:ansh.chandnani@gmail.com"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Email
                            </a>
                        </Button>
                    </div>
                </div>
            </div>
        </main>
    )
}
