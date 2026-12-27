import Link from "next/link"
import { SiLinkedin, SiGithub, SiGooglescholar } from "react-icons/si"

export default function SocialLinks() {
    const socialLinks = [
        {
            name: "GitHub",
            href: "https://github.com/mrdebator",
            icon: SiGithub,
            external: true,
        },
        {
            name: "LinkedIn",
            href: "https://www.linkedin.com/in/anshchandnani/",
            icon: SiLinkedin,
            external: true,
        },
        {
            name: "Research & Publications",
            href: "/research",
            icon: SiGooglescholar,
            external: false,
        },
    ]

    return (
        <div className="flex justify-center items-center gap-10">
            {socialLinks.map((link) => (
                <Link
                    key={link.name}
                    href={link.href}
                    title={link.name}
                    target={link.external ? "_blank" : undefined}
                    rel={link.external ? "me noopener noreferrer" : undefined}
                    className="text-muted-foreground transition-colors hover:text-primary"
                >
                    <link.icon className="h-12 w-12" />
                    <span className="sr-only">{link.name}</span>
                </Link>
            ))}
        </div>
    )
}
