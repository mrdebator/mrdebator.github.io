"use client"

import { useEffect, useState } from "react"

const ROLES = [
    "Security Engineer",
    "Hacker",
    "Researcher",
    "Debater",
    "Swimmer",
]

const INTERVAL_MS = 2800

export default function KineticRole() {
    const [index, setIndex] = useState(0)
    const [prevIndex, setPrevIndex] = useState<number | null>(null)
    const [reducedMotion, setReducedMotion] = useState(false)

    useEffect(() => {
        const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
        const update = () => setReducedMotion(mq.matches)
        update()
        mq.addEventListener("change", update)
        return () => mq.removeEventListener("change", update)
    }, [])

    useEffect(() => {
        if (reducedMotion) return
        const id = window.setInterval(() => {
            setIndex((current) => {
                setPrevIndex(current)
                return (current + 1) % ROLES.length
            })
        }, INTERVAL_MS)
        return () => window.clearInterval(id)
    }, [reducedMotion])

    if (reducedMotion) {
        return <span className="text-muted-foreground">{ROLES[0]}</span>
    }

    return (
        <span
            className="relative inline-grid overflow-hidden align-bottom h-[1.4em] leading-[1.4em]"
            aria-live="polite"
            aria-atomic="true"
        >
            <span className="invisible col-start-1 row-start-1 select-none" aria-hidden="true">
                Security Engineer
            </span>

            {prevIndex !== null && prevIndex !== index && (
                <span
                    key={`exit-${prevIndex}-${index}`}
                    className="col-start-1 row-start-1 text-muted-foreground animate-kinetic-exit pointer-events-none"
                    aria-hidden="true"
                >
                    {ROLES[prevIndex]}
                </span>
            )}

            <span
                key={`enter-${index}`}
                className={`col-start-1 row-start-1 text-muted-foreground ${
                    prevIndex !== null ? "animate-kinetic-enter" : ""
                }`}
            >
                {ROLES[index]}
            </span>
        </span>
    )
}
