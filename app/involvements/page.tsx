import StaticRedirect from "@/components/static-redirect"

export const metadata = {
    title: "Service",
    robots: { index: false, follow: true },
}

export default function InvolvementsRedirectPage() {
    return <StaticRedirect to="/service/" label="Service" preserveHash />
}
