import StaticRedirect from "@/components/static-redirect"

export const metadata = {
    title: "Research",
    robots: { index: false, follow: true },
}

export default function PublicationsRedirectPage() {
    return <StaticRedirect to="/research/" label="Research" preserveHash />
}
