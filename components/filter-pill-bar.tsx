"use client"

import React from "react"
import { Layers, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export interface FilterPillItem {
    id: string
    aliases?: string[]
    label: string
    count: number
    icon?: LucideIcon
}

interface FilterPillBarProps {
    items: FilterPillItem[]
    selectedId: string | null
    onSelect: (id: string | null) => void
    allLabel?: string
    totalCount: number
    ariaLabel: string
    className?: string
}

export default function FilterPillBar({
    items,
    selectedId,
    onSelect,
    allLabel = "All",
    totalCount,
    ariaLabel,
    className,
}: FilterPillBarProps) {
    const isAllSelected = selectedId === null

    return (
        <nav
            aria-label={ariaLabel}
            className={cn("flex flex-wrap items-center gap-2", className)}
        >
            <button
                type="button"
                aria-pressed={isAllSelected}
                onClick={() => onSelect(null)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    isAllSelected
                        ? "bg-slate-700 text-white border border-transparent"
                        : "bg-slate-900/80 text-gray-400 hover:text-white hover:bg-slate-800 border border-slate-800/80"
                }`}
            >
                <Layers className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                <span>{allLabel}</span>
                <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                        isAllSelected
                            ? "bg-slate-600 text-slate-200"
                            : "bg-slate-800/80 text-slate-400"
                    }`}
                >
                    {totalCount}
                </span>
            </button>

            {items.map((item) => {
                const Icon = item.icon
                const isSelected =
                    selectedId === item.id ||
                    Boolean(selectedId && item.aliases?.includes(selectedId))

                return (
                    <button
                        key={item.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => onSelect(isSelected ? null : item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                            isSelected
                                ? "bg-slate-700 text-white border border-transparent"
                                : "bg-slate-900/80 text-gray-400 hover:text-white hover:bg-slate-800 border border-slate-800/80"
                        }`}
                    >
                        {Icon && (
                            <Icon className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        )}
                        <span>{item.label}</span>
                        <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                isSelected
                                    ? "bg-slate-600 text-slate-200"
                                    : "bg-slate-800/80 text-slate-400"
                            }`}
                        >
                            {item.count}
                        </span>
                    </button>
                )
            })}
        </nav>
    )
}
