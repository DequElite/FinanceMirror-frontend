// src/app/privacy/page.tsx
'use client'

import { useTranslations } from 'next-intl'
import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft, Check, Sparkles } from 'lucide-react'
import LocaleSwitcher from '@/components/layout/LocaleSwitcher'
import styles from './privacy.module.scss'

type Block =
    | { type: 'p'; text: string; emphasis?: boolean }
    | { type: 'h'; text: string }
    | { type: 'list'; items: string[] }
    | { type: 'featureList'; items: { label: string; text: string }[] }
    | { type: 'table'; headers: string[]; rows: string[][] }
    | { type: 'card' }
    | { type: 'contactCard' }

type Section = {
    id: string
    number: string
    title: string
    highlight?: boolean
    blocks: Block[]
}

function ServiceCard({
                         serviceLabel,
                         serviceValue,
                         websiteLabel,
                         websiteValue,
                         contactLabel,
                         contactValue,
                     }: {
    serviceLabel: string
    serviceValue: string
    websiteLabel: string
    websiteValue: string
    contactLabel: string
    contactValue: string
}) {
    return (
        <div className={styles.serviceCard}>
            <div className={styles.serviceCard__item}>
                <span className={styles.serviceCard__label}>{serviceLabel}</span>
                <span className={styles.serviceCard__value}>{serviceValue}</span>
            </div>
            <div className={styles.serviceCard__item}>
                <span className={styles.serviceCard__label}>{websiteLabel}</span>
                <span className={styles.serviceCard__value}>{websiteValue}</span>
            </div>
            <div className={styles.serviceCard__item}>
                <span className={styles.serviceCard__label}>{contactLabel}</span>
                <span className={styles.serviceCard__value}>{contactValue}</span>
            </div>
        </div>
    )
}

function BlockRenderer({ block, t }: { block: Block; t: ReturnType<typeof useTranslations> }) {
    switch (block.type) {
        case 'h':
            return <h3 className={styles.subheading}>{block.text}</h3>

        case 'p':
            return (
                <p
                    className={`${styles.paragraph} ${
                        block.emphasis ? styles['paragraph--emphasis'] : ''
                    }`}
                >
                    {block.text}
                </p>
            )

        case 'list':
            return (
                <ul className={styles.list}>
                    {block.items.map((item) => (
                        <li key={item}>
                            <Check size={14} /> {item}
                        </li>
                    ))}
                </ul>
            )

        case 'featureList':
            return (
                <ul className={styles.featureList}>
                    {block.items.map((item) => (
                        <li key={item.label}>
                            <span className={styles.featureList__label}>{item.label}</span>
                            <span className={styles.featureList__text}>{item.text}</span>
                        </li>
                    ))}
                </ul>
            )

        case 'table':
            return (
                <table className={styles.table}>
                    <thead>
                    <tr>
                        {block.headers.map((h) => (
                            <th key={h}>{h}</th>
                        ))}
                    </tr>
                    </thead>
                    <tbody>
                    {block.rows.map((row) => (
                        <tr key={row.join('-')}>
                            {row.map((cell, i) => (
                                <td key={i}>{cell}</td>
                            ))}
                        </tr>
                    ))}
                    </tbody>
                </table>
            )

        case 'card': {
            const card = t.raw('serviceCard') as {
                serviceLabel: string
                serviceValue: string
                websiteLabel: string
                websiteValue: string
                contactLabel: string
                contactValue: string
            }
            return <ServiceCard {...card} />
        }

        case 'contactCard': {
            const card = t.raw('serviceCard') as { contactValue: string }
            return (
                <a className={styles.contactCard} href={`mailto:${card.contactValue}`}>
                    <Sparkles size={15} /> {card.contactValue}
                </a>
            )
        }

        default:
            return null
    }
}

export default function PrivacyPolicyPage() {
    const t = useTranslations('Privacy')
    const sections = t.raw('sections') as Section[]

    return (
        <div className={styles.page}>
            {/* ---------------------------------------------------- Header */}
            <header className={styles.header}>
                <div className={styles.header__inner}>
                    <Link href="/" className={styles.brand}>
                        <Image src="/FinanceMirror_Logo.png" alt="FinanceMirror" width={36} height={36} />
                        <span className={styles.brand__text}>
              <span className={styles.brand__name}>FinanceMirror</span>
              <span className={styles.brand__tag}>Your personal finance tracker</span>
            </span>
                    </Link>

                    <Link href="/" className={styles.backLink}>
                        <ArrowLeft size={15} /> {t('backHome')}
                    </Link>
                </div>
            </header>

            {/* ---------------------------------------------------- Hero */}
            <section className={styles.hero}>
                <div className={styles.hero__inner}>
          <span className={styles.hero__eyebrow}>
            <Sparkles size={14} /> {t('eyebrow')}
          </span>
                    <h1 className={styles.hero__title}>{t('title')}</h1>
                    <span className={styles.hero__meta}>{t('lastUpdated')}</span>
                    <p className={styles.hero__intro}>{t('intro')}</p>
                </div>
            </section>

            {/* ---------------------------------------------------- Body */}
            <div className={styles.body}>
                <nav className={styles.toc}>
                    <p className={styles.toc__title}>{t('tocTitle')}</p>
                    <ul className={styles.toc__list}>
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a className={styles.toc__link} href={`#${section.id}`}>
                                    {section.number}. {section.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className={styles.content}>
                    {sections.map((section) => (
                        <div
                            key={section.id}
                            id={section.id}
                            className={`${styles.section} ${
                                section.highlight ? styles['section--highlight'] : ''
                            }`}
                        >
                            <div className={styles.section__head}>
                                <span className={styles.section__num}>{section.number}.</span>
                                <h2 className={styles.section__title}>{section.title}</h2>
                            </div>
                            {section.blocks.map((block, i) => (
                                <BlockRenderer key={i} block={block} t={t} />
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            {/* ---------------------------------------------------- Footer */}
            <footer className={styles.footer}>
                <div className={styles.footer__inner}>
                    <Link href="/" className={styles.brand}>
                        <Image src="/FinanceMirror_Logo.png" alt="FinanceMirror" width={36} height={36} />
                        <span className={styles.brand__name}>FinanceMirror</span>
                    </Link>
                    <div className={styles.footer__links}>
                        <Link href="/login">Login</Link>
                        <Link href="/register">Sign Up</Link>
                        <Link href="/privacy">{t('title')}</Link>
                        <a href="/#faq">FAQ</a>
                    </div>
                    <span className={styles.footer__copy}>© 2026 FinanceMirror. All rights reserved.</span>
                </div>
            </footer>

            {/* Locale switcher — bottom of page */}
            <div className={styles.footerBottom}>
                <div className={styles.footerBottom__inner}>
                    <div className={styles.footerBottom__switcher}>
                        <LocaleSwitcher />
                    </div>
                </div>
            </div>
        </div>
    )
}