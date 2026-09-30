'use client'

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState } from "react"
import { useTranslations } from "next-intl"
import LocaleSwitcher from "@/components/layout/LocaleSwitcher";
import { LayoutDashboard, FileBarChart, Wallet, TrendingUp, User, LucideIcon, History } from "lucide-react";
import {useQuery} from "@tanstack/react-query";
import {profileService} from "@/api/services/profile.service";
import Profile from "@/types/profile.type";

export default function Sidebar() {
    const pathname = usePathname()
    const [open, setOpen] = useState(false)
    const t = useTranslations('Sidebar')

    const navItems: NavItem[] = [
        { label: t('dashboard'),     href: "/dashboard",               icon: LayoutDashboard },
        { label: t('weeklyReport'),  href: "/dashboard/reports", icon: FileBarChart },
        { label: t('financialHistory'),       href: "/dashboard/history-reports",       icon: History },
        { label: t('moneySpending'), href: "/dashboard/money-spending",icon: Wallet },
        { label: t('balance'),       href: "/dashboard/balance",       icon: TrendingUp },
        { label: t('profile'),       href: "/dashboard/profile",       icon: User },
    ]

    const normalizedPathname = pathname.replace(/^\/[a-z]{2}(-[A-Z]{2})?(?=\/|$)/, "") || "/"

    return (
        <>
            <aside className="hidden md:flex h-screen w-[17.5%] min-w-[180px] p-4 gap-4 flex-col items-start justify-start border-r border-[#E2E4E9] bg-[#0F1729]">
                <SidebarContent pathname={normalizedPathname} navItems={navItems} />
            </aside>

            <header className="flex md:hidden w-full px-4 py-3 bg-white border-b border-[#E2E4E9] items-center justify-between sticky top-0 z-40">
                <div className="flex items-center gap-2">
                    <Image src="/FinanceMirror_Logo.png" alt="fmi" width={36} height={36} />
                    <span className="font-semibold text-[1.1rem]">FinanceMirror</span>
                </div>

                <button
                    onClick={() => setOpen(!open)}
                    aria-label="Toggle menu"
                    className="flex flex-col gap-[5px] p-1"
                >
                    <span className={`block w-6 h-[2px] bg-[#1a202c] transition-all duration-300 origin-center
                        ${open ? "rotate-45 translate-y-[7px]" : ""}`}
                    />
                    <span className={`block w-6 h-[2px] bg-[#1a202c] transition-all duration-300
                        ${open ? "opacity-0 scale-x-0" : ""}`}
                    />
                    <span className={`block w-6 h-[2px] bg-[#1a202c] transition-all duration-300 origin-center
                        ${open ? "-rotate-45 -translate-y-[7px]" : ""}`}
                    />
                </button>
            </header>

            <div
                onClick={() => setOpen(false)}
                className={`
                    fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]
                    transition-opacity duration-300 md:hidden
                    ${open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
                `}
            />

            <div className={`
                fixed top-0 left-0 z-50 h-full w-[72vw] max-w-[280px]
                bg-[#0F1729] flex flex-col p-5 gap-5
                shadow-xl transition-transform duration-300 ease-out
                md:hidden
                ${open ? "translate-x-0" : "-translate-x-full"}
            `}>
                <SidebarContent pathname={normalizedPathname} navItems={navItems} onNavigate={() => setOpen(false)} />
            </div>
        </>
    )
}

type NavItem = { label: string; href: string; icon: LucideIcon }

function SidebarContent({ pathname, navItems, onNavigate }: {
    pathname: string
    navItems: NavItem[]
    onNavigate?: () => void
}) {
    const t = useTranslations('Sidebar')

    return (
        <>
            <header className="flex items-center">
                <Image src="/FinanceMirror_Logo_no_bg.png" alt="fmi" width={60} height={60} />
                <div>
                    <h1 className="font-semibold text-[1.3rem] text-[#FFFFFF]">FinanceMirror</h1>
                    <p className="text-[#90A1B9] -mt-1 text-[0.9rem]">{t("subtitle")}</p>
                </div>
            </header>


            <ul className="flex flex-col w-full gap-3 ">
                {navItems.map((item) => {
                    const isActive = pathname === item.href
                    const ItemIcon = item.icon
                    return (
                        <li
                            key={item.href}
                            className="relative flex justify-start items-center w-full rounded-2xl overflow-hidden group"
                        >
                            <span
                                className={`
                                    absolute left-0 top-1/2 -translate-y-1/2
                                    bg-[#818CF8]
                                    h-[52%] min-h-[24px] w-[2%]
                                    rounded-r-xl
                                    origin-center transition-transform duration-300 ease-out
                                    ${isActive ? "scale-y-100" : "scale-y-0"}
                                `}
                            ></span>
                            <div className={`
                                absolute inset-0 origin-left transition-transform duration-300
                                bg-[rgba(255,255,255,0.1)] rounded-2xl
                                ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}
                            `} />
                            <Link
                                href={item.href}
                                onClick={onNavigate}
                                className="relative z-10 flex items-center gap-3 w-full h-full p-4 transition-colors duration-300 group-hover:text-[#FFFFFF] text-[#90A1B9] text-[1.1rem] font-medium"
                                style={isActive ? { color: "#FFFFFF" } : {}}
                            >
                                <ItemIcon
                                    size={23}
                                    color={isActive ? "#FFFFFF" : "#90A1B9"}
                                />
                                <span>{item.label}</span>
                            </Link>
                        </li>
                    )
                })}
            </ul>

            <div className="mt-auto w-full">
                <LocaleSwitcher />
            </div>
        </>
    )
}