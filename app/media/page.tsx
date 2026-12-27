import StaticRedirect from "@/components/static-redirect"

export const metadata = {
    title: "Service & Media",
    robots: { index: false, follow: true },
}

export default function MediaRedirectPage() {
    return <StaticRedirect to="/service/#media" label="Service & Media" />
}
