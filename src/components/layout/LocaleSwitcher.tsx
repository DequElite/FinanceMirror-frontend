'use client'

import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {useLocale} from 'next-intl'

const LOCALES = [
    { code: 'uk', label: 'UK', flag: '🇺🇦' },
    { code: 'en', label: 'EN', flag: '🇬🇧' },
] as const

export default function LocaleSwitcher() {
    const pathname = usePathname()
    const currentLocale = useLocale()

    const redirectedPathname = (locale: string) => {
        const segments = pathname.split('/')
        segments[1] = locale
        return segments.join('/')
    }

    return (
        <div className="w-full flex items-center gap-1 p-1 rounded-2xl bg-white/5 border border-white/10">
            {LOCALES.map((locale) => {
                const isActive = currentLocale === locale.code
                return (
                    <Link
                        key={locale.code}
                        href={redirectedPathname(locale.code)}
                        className={`
                            flex-1 flex items-center justify-center gap-1.5
                            py-2 rounded-xl text-sm font-medium
                            transition-colors duration-200
                            ${isActive
                            ? "bg-[#818CF8] text-white"
                            : "text-[#90A1B9] hover:text-white hover:bg-white/5"
                        }
                        `}
                    >
                        <span>{locale.flag}</span>
                        <span>{locale.label}</span>
                    </Link>
                )
            })}
        </div>
    )
}