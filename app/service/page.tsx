import { Award } from "lucide-react"
import SectionHeading from "@/components/section-heading"
import { createPageMetadata } from "@/lib/metadata"
import ServiceClientPage from "./ServiceClientPage"

const PAGE_SUBTITLE =
    "How I give back to the security community through judging, speaking, teaching, and mentorship."

export const metadata = createPageMetadata({
    title: "Service",
    description: PAGE_SUBTITLE,
    path: "/service/",
})

export default function ServicePage() {
    return (
        <main className="min-h-screen pt-6 md:pt-24 pb-16">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center text-center gap-4">
                    <Award className="h-12 w-12 text-primary" />
                    <SectionHeading
                        title="Service & Community"
                        subtitle={PAGE_SUBTITLE}
                    />
                </div>

                <ServiceClientPage />
            </div>
        </main>
    )
}
