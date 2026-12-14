"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function BlogRedirectPage() {
    useEffect(() => {
        window.location.replace("/compendium/");
    }, []);

    return (
        <main className="min-h-screen flex flex-col items-center justify-center px-4 text-center">
            <meta httpEquiv="refresh" content="0; url=/compendium/" />
            <link rel="canonical" href="https://anshc.me/compendium/" />
            <p className="text-muted-foreground mb-2">Redirecting to Compendium...</p>
            <Link href="/compendium/" className="text-emerald-400 hover:underline underline-offset-4">
                Continue to /compendium/
            </Link>
        </main>
    );
}
