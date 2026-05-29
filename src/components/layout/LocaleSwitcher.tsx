'use client'

import {usePathname} from 'next/navigation'
import Link from 'next/link'
import {useLocale} from 'next-intl'

export default function LocaleSwitcher() {

    const pathname = usePathname()
    const currentLocale = useLocale()

    const redirectedPathname = (locale: string) => {

        const segments = pathname.split('/')

        segments[1] = locale

        return segments.join('/')
    }

    return (
        <div className="flex gap-2">

            <Link
                href={redirectedPathname('uk')}
                className={`
                    px-3 py-1 rounded-xl transition
                    ${currentLocale === 'uk'
                    ? 'bg-black text-white'
                    : 'bg-neutral-100 hover:bg-neutral-200'
                }
                `}
            >
                🇺🇦 UK
            </Link>

            <Link
                href={redirectedPathname('en')}
                className={`
                    px-3 py-1 rounded-xl transition
                    ${currentLocale === 'en'
                    ? 'bg-black text-white'
                    : 'bg-neutral-100 hover:bg-neutral-200'
                }
                `}
            >
                🇬🇧 EN
            </Link>

        </div>
    )
}