import StaticRedirect from "@/components/static-redirect"

export const metadata = {
    title: "Compendium",
    robots: { index: false, follow: true },
}

export default function BlogRedirectPage() {
    return <StaticRedirect to="/compendium/" label="Compendium" />
}
