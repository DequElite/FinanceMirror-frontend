// src/app/page.tsx
'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, type Variants } from 'framer-motion'
import { useTranslations } from 'next-intl'
import {
  ArrowRight,
  Sparkles,
  TrendingUp,
  Wallet,
  BarChart3,
  FileText,
  ShieldCheck,
  PenLine,
  ClipboardList,
  Wand2,
  Check,
  X,
  ChevronDown,
  Gauge,
  Timer,
  Activity,
  Crown,
  Play, CircleDollarSign, ShoppingBag,
} from 'lucide-react'
import { ReturnAccessToken } from '@/utils/accessToken.util'
import styles from './landing.module.scss'
import Image from "next/image";
import Link from "next/link";
import LocaleSwitcher from '@/components/layout/LocaleSwitcher'

const STEP_ICONS = [PenLine, ClipboardList, Wand2]
const FEATURE_ICONS = [TrendingUp, Sparkles, BarChart3, FileText, ShieldCheck]

type PlanRow = { label: string; included: boolean }
type Plan = {
  name: string
  desc: string
  price: string
  period: string
  featured: boolean
  cta: string
  rows: PlanRow[]
}
type FaqItem = { q: string; a: string }
type StepItem = { title: string; desc: string }
type FeatureItem = { title: string; desc: string }
type ExcelRow = { bad: string; good: string }

// ------------------------------------------------------------
// Motion helpers
// ------------------------------------------------------------

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

const staggerParent: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } },
}

function Reveal({
                  children,
                  className,
                  delay = 0,
                }: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  return (
      <motion.div
          className={className}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          variants={fadeUp}
          transition={{ delay }}
      >
        {children}
      </motion.div>
  )
}

// ------------------------------------------------------------
// Page
// ------------------------------------------------------------

export default function Home() {
  const router = useRouter()
  const t = useTranslations('Home')
  const [openFaq, setOpenFaq] = useState<number>(0)

  useEffect(() => {
    const token = ReturnAccessToken()
    if (token) {
      router.replace('/dashboard')
      return
    }
  }, [router])

  const NAV_LINKS = [
    { label: t('nav.howItWorks'), href: '#how-it-works' },
    { label: t('nav.features'), href: '#features' },
    { label: t('nav.subscription'), href: '#pricing' },
    { label: t('nav.faq'), href: '#faq' },
  ]

  const BAD_ROWS = t.raw('explains.badRows') as string[]
  const GOOD_ROWS = t.raw('explains.goodRows') as string[]
  const STEPS = t.raw('howItWorks.steps') as StepItem[]
  const FEATURES = t.raw('features.items') as FeatureItem[]
  const EXCEL_ROWS = t.raw('excelCompare.rows') as ExcelRow[]
  const PLANS = t.raw('pricing.plans') as Plan[]
  const FAQ = t.raw('faq.items') as FaqItem[]

  return (
      <div className={styles.page}>
        {/* ---------------------------------------------------- Header */}
        <header className={styles.header}>
          <div className={styles.header__inner}>
            <div className={styles.brand}>
              <Image src={"/FinanceMirror_Logo.png"} alt={"fmi"} width={45} height={45} />
              <span className={styles.brand__text}>
              <span className={styles.brand__name}>FinanceMirror</span>
              <span className={styles.brand__tag}>{t('nav.subscription') && ''}Your personal finance tracker</span>
            </span>
            </div>

            <nav className={styles.nav}>
              {NAV_LINKS.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label}
                  </a>
              ))}
            </nav>

            <div className={styles.headerActions}>
              <button
                  type="button"
                  className={styles.headerActions__login}
                  onClick={() => router.push('/login')}
              >
                {t('header.login')}
              </button>
              <button
                  type="button"
                  className={`${styles.btn} ${styles['btn--primary']} ${styles['btn--sm']}`}
                  onClick={() => router.push('/signup')}
              >
                {t('header.tryFree')}
              </button>
            </div>
          </div>
        </header>

        {/* ---------------------------------------------------- Hero */}
        <section className={styles.hero}>
          <div className={styles.hero__inner}>
            <motion.div
                className={styles.heroCopy}
                initial="hidden"
                animate="show"
                variants={staggerParent}
            >
              <motion.span variants={fadeUp} className={styles.heroCopy__eyebrow}>
                <Sparkles size={14} /> {t('hero.eyebrow')}
              </motion.span>

              <motion.h1 variants={fadeUp} className={styles.heroCopy__title}>
                {t('hero.titleLine1')}
                <br />
                <span>{t('hero.titleHighlight')}</span>
              </motion.h1>

              <motion.p variants={fadeUp} className={styles.heroCopy__subtitle}>
                {t('hero.subtitle')}
              </motion.p>

              <motion.div variants={fadeUp} className={styles.heroCopy__actions}>
                <button
                    type="button"
                    className={`${styles.btn} ${styles['btn--primary']}`}
                    onClick={() => router.push('/login')}
                >
                  {t('hero.ctaPrimary')} <ArrowRight size={16} />
                </button>
                <a
                    className={`${styles.btn} ${styles['btn--ghost']}`}
                    href={NAV_LINKS[0].href}
                >
                  <Play size={15} /> {t('hero.ctaDemo')}
                </a>
              </motion.div>
            </motion.div>

            <motion.div
                className={styles.heroVisual}
                initial={{ opacity: 0, scale: 0.94, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, ease: 'easeOut', delay: 0.15 }}
            >
              <div className={styles.balanceCard}>
                <div className={styles.balanceCard__top}>
                  <span className={styles.balanceCard__label}>{t('hero.balanceLabel')}</span>
                  <span className={styles.balanceCard__badge}>
                  <TrendingUp size={12} /> {t('hero.balanceBadge')}
                </span>
                </div>
                <div className={styles.balanceCard__amount}>
                  234,00<span>USD</span>
                </div>
                <div className={styles.balanceCard__meta}>{t('hero.balanceMeta')}</div>

                <div className={styles.miniStats}>
                  <div className={`${styles.miniStat} ${styles['miniStat--teal']}`}>
                  <span className={styles.miniStat__icon}>
                    <Activity size={14} />
                  </span>
                    <div className={styles.miniStat__label}>{t('hero.spent')}</div>
                    <div className={styles.miniStat__value}>$234,00</div>
                  </div>
                  <div className={`${styles.miniStat} ${styles['miniStat--orange']}`}>
                  <span className={styles.miniStat__icon}>
                    <Timer size={14} />
                  </span>
                    <div className={styles.miniStat__label}>{t('hero.dailyLimit')}</div>
                    <div className={styles.miniStat__value}>$234,00</div>
                  </div>
                  <div className={`${styles.miniStat} ${styles['miniStat--green']}`}>
                  <span className={styles.miniStat__icon}>
                    <Gauge size={14} />
                  </span>
                    <div className={styles.miniStat__label}>{t('hero.rate')}</div>
                    <div className={styles.miniStat__value}>{t('hero.rateValue')}</div>
                  </div>
                </div>
              </div>

              <motion.div
                  className={styles.aiBubble}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6 }}
              >
              <span className={styles.aiBubble__icon}>
                <Sparkles size={13} />
              </span>
                <span>
                <strong>{t('hero.aiBubble')}</strong>
              </span>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------- Explains */}
        <section className={styles.section}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>
                {t('explains.titleLine1')} <span>{t('explains.titleHighlight')}</span> {t('explains.titleLine2')}
              </h2>
              <p className={styles.sectionHead__subtitle}>
                {t('explains.subtitle')}
              </p>
            </Reveal>

            <div className={styles.compareGrid}>
              <Reveal>
                <div className={`${styles.compareCard} ${styles['compareCard--bad']}`}>
                  <div className={styles.compareCard__head}>
                  <span className={styles.compareCard__icon}>
                    <FileText size={15} />
                  </span>
                    {t('explains.standardTracker')}
                  </div>
                  <ul className={styles.compareCard__list}>
                    {BAD_ROWS.map((row) => (
                        <li key={row} className={styles.compareCard__row}>
                          <X size={15} /> {row}
                        </li>
                    ))}
                  </ul>
                  <div className={styles.compareCard__footNote}>{t('explains.totalNote')}</div>
                </div>
              </Reveal>

              <Reveal delay={0.1}>
                <div className={`${styles.compareCard} ${styles['compareCard--good']}`}>
                  <div className={styles.compareCard__head}>
                  <span className={styles.compareCard__icon}>
                    <Sparkles size={15} />
                  </span>
                    {t('explains.financeMirror')}
                  </div>
                  <ul className={styles.compareCard__list}>
                    {GOOD_ROWS.map((row) => (
                        <li key={row} className={styles.compareCard__row}>
                          <Check size={15} /> {row}
                        </li>
                    ))}
                  </ul>
                  <div className={styles.compareCard__ai}>
                    <Sparkles size={15} />
                    <span>{t('explains.aiNote')}</span>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- Can-I-Buy-It demo */}
        <section className={`${styles.section} ${styles['section--soft']}`}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>
                {t('canIBuyIt.titleLine1')} <span>{t('canIBuyIt.titleHighlight')}</span>
              </h2>
              <p className={styles.sectionHead__subtitle}>
                {t('canIBuyIt.subtitle')}
              </p>
            </Reveal>

            <div className={styles.cibiDemo}>
              <Reveal className={styles.cibiDemo__form}>
                <h3 className={styles.cibiDemo__formTitle}>{t('canIBuyIt.formTitle')}</h3>

                <span className={styles.cibiDemo__label}>{t('canIBuyIt.descriptionLabel')}</span>
                <div className={styles.cibiDemo__input}>
                  <ShoppingBag size={16} />
                  <span>{t('canIBuyIt.descriptionValue')}</span>
                </div>

                <span className={styles.cibiDemo__label}>{t('canIBuyIt.priceLabel')}</span>
                <div className={styles.cibiDemo__input}>
                  <CircleDollarSign size={16} />
                  <span>{t('canIBuyIt.priceValue')}</span>
                </div>

                <button
                    type="button"
                    className={`${styles.btn} ${styles['btn--primary']} ${styles['btn--block']} ${styles.cibiDemo__analyzeBtn}`}
                    onClick={() => router.push('/signup')}
                >
                  {t('canIBuyIt.analyzeButton')}
                </button>
              </Reveal>

              <Reveal delay={0.1} className={styles.cibiDemo__result}>
                <div className={styles.cibiDemo__resultHead}>
                  <Sparkles size={15} /> {t('canIBuyIt.aiResponseLabel')}
                </div>

                <span className={styles.cibiDemo__badge}>
                  <Check size={12} /> {t('canIBuyIt.badge')}
                </span>

                <p className={styles.cibiDemo__resultText}>{t('canIBuyIt.resultText')}</p>

                <div className={styles.cibiDemo__balance}>
                  <span>{t('canIBuyIt.balanceAfterLabel')}</span>
                  <strong>$24,00</strong>
                </div>
              </Reveal>
            </div>

            <Reveal delay={0.15} className={styles.cibiDemo__footer}>
              <p>{t('canIBuyIt.disclaimer')}</p>
              <Link href="/signup" className={styles.cibiDemo__cta}>
                {t('canIBuyIt.ctaLink')} <ArrowRight size={14} />
              </Link>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------- How it works */}
        <section id="how-it-works" className={`${styles.section} ${styles['section--soft']}`}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>
                {t('howItWorks.titleLine1')} <span>{t('howItWorks.titleHighlight')}</span>
              </h2>
              <p className={styles.sectionHead__subtitle}>
                {t('howItWorks.subtitle')}
              </p>
            </Reveal>

            <motion.div
                className={styles.stepsGrid}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-80px' }}
                variants={staggerParent}
            >
              {STEPS.map((step, i) => {
                const Icon = STEP_ICONS[i]
                return (
                    <motion.div key={step.title} variants={fadeUp} className={styles.stepCard}>
                      <div className={styles.stepCard__top}>
                    <span className={styles.stepCard__icon}>
                      <Icon size={19} />
                    </span>
                        <span className={styles.stepCard__num}>{`0${i + 1}`}</span>
                      </div>
                      <h3 className={styles.stepCard__title}>{step.title}</h3>
                      <p className={styles.stepCard__desc}>{step.desc}</p>
                    </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------- Features */}
        <section id="features" className={styles.section}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>
                {t('features.titleLine1')} <span>{t('features.titleHighlight')}</span>
              </h2>
              <p className={styles.sectionHead__subtitle}>
                {t('features.subtitle')}
              </p>
            </Reveal>

            <motion.div
                className={styles.featureGrid}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-80px' }}
                variants={staggerParent}
            >
              {FEATURES.map((f, i) => {
                const Icon = FEATURE_ICONS[i]
                return (
                    <motion.div key={f.title} variants={fadeUp} className={styles.featureCard}>
                  <span className={styles.featureCard__icon}>
                    <Icon size={18} />
                  </span>
                      <h3 className={styles.featureCard__title}>{f.title}</h3>
                      <p className={styles.featureCard__desc}>{f.desc}</p>
                    </motion.div>
                )
              })}
            </motion.div>
          </div>
        </section>

        {/* ---------------------------------------------------- Excel compare */}
        <section className={`${styles.section} ${styles['section--soft']}`}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>{t('excelCompare.title')}</h2>
              <p className={styles.sectionHead__subtitle}>
                {t('excelCompare.subtitle')}
              </p>
            </Reveal>

            <Reveal>
              <div className={styles.compareTable}>
                <div className={styles.compareTable__head}>
                  <div>{t('excelCompare.headRegular')}</div>
                  <div>{t('excelCompare.headFinanceMirror')}</div>
                </div>
                {EXCEL_ROWS.map((row) => (
                    <div key={row.bad} className={styles.compareTable__row}>
                      <div>
                        <X size={14} /> {row.bad}
                      </div>
                      <div>
                        <Check size={14} /> {row.good}
                      </div>
                    </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* ---------------------------------------------------- Pricing */}
        <section id="pricing" className={styles.section}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>{t('pricing.title')}</h2>
              <p className={styles.sectionHead__subtitle}>
                {t('pricing.subtitle')}
              </p>
            </Reveal>

            <div className={styles.pricingGrid}>
              {PLANS.map((plan, i) => (
                  <Reveal key={plan.name} delay={i * 0.1}>
                    <div
                        className={`${styles.priceCard} ${
                            plan.featured ? styles['priceCard--featured'] : ''
                        }`}
                    >
                      {plan.featured && (
                          <span className={styles.priceCard__badge}>
                      <Crown size={12} /> {t('pricing.recommended')}
                    </span>
                      )}
                      <h3 className={styles.priceCard__title}>{plan.name}</h3>
                      <p className={styles.priceCard__desc}>{plan.desc}</p>
                      <div className={styles.priceCard__price}>
                        {plan.price}
                        <span>{plan.period}</span>
                      </div>
                      <ul className={styles.priceCard__list}>
                        {plan.rows.map((row) => (
                            <li
                                key={row.label}
                                className={`${styles.priceCard__row} ${
                                    !row.included ? styles['priceCard__row--off'] : ''
                                }`}
                            >
                              {row.included ? <Check size={15} /> : <X size={15} />}
                              {row.label}
                            </li>
                        ))}
                      </ul>
                      <button
                          type="button"
                          className={`${styles.btn} ${styles['btn--block']} ${
                              plan.featured ? styles['btn--primary'] : styles['btn--ghost']
                          }`}
                          onClick={() => router.push('/signup')}
                      >
                        {plan.cta}
                      </button>
                    </div>
                  </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- FAQ */}
        <section id="faq" className={`${styles.section} ${styles['section--soft']}`}>
          <div className={styles.section__inner}>
            <Reveal className={styles.sectionHead}>
              <h2 className={styles.sectionHead__title}>{t('faq.title')}</h2>
              <p className={styles.sectionHead__subtitle}>
                {t('faq.subtitle')}
              </p>
            </Reveal>

            <div className={styles.faqList}>
              {FAQ.map((item, i) => {
                const isOpen = openFaq === i
                return (
                    <Reveal key={item.q} delay={i * 0.05}>
                      <div className={styles.faqItem}>
                        <button
                            type="button"
                            className={styles.faqItem__q}
                            onClick={() => setOpenFaq(isOpen ? -1 : i)}
                            aria-expanded={isOpen}
                        >
                          {item.q}
                          <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.2 }}>
                            <ChevronDown size={18} />
                          </motion.span>
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                              <motion.div
                                  className={styles.faqItem__a}
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: 'auto', opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.22, ease: 'easeInOut' }}
                              >
                                <p>{item.a}</p>
                              </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </Reveal>
                )
              })}
            </div>
          </div>
        </section>

        {/* ---------------------------------------------------- CTA banner */}
        <div className={styles.ctaBanner}>
          <Reveal className={styles.ctaBanner__inner}>
            <h2 className={styles.ctaBanner__title}>{t('cta.title')}</h2>
            <p className={styles.ctaBanner__subtitle}>{t('cta.subtitle')}</p>
            <button
                type="button"
                className={`${styles.btn} ${styles['btn--primary']}`}
                onClick={() => router.push('/signup')}
            >
              {t('cta.button')} <ArrowRight size={16} />
            </button>
          </Reveal>
        </div>

        <footer className={styles.footer}>
          <div className={styles.footer__inner}>
            <div className={styles.brand}>
              <Image src={"/FinanceMirror_Logo.png"} alt={"fmi"} width={45} height={45} />
              <span className={styles.brand__name}>FinanceMirror</span>
            </div>
            <div className={styles.footer__links}>
              <Link href="/login">{t('footer.login')}</Link>
              <Link href="/signup">{t('footer.signUp')}</Link>
              <Link href="/privacy">{t('footer.privacy')}</Link>
              <a href="#faq">{t('footer.faq')}</a>
            </div>
            <span className={styles.footer__copy}>{t('footer.copyright')}</span>

            <div className={styles.footer__locale}>
              <LocaleSwitcher />
            </div>
          </div>
        </footer>
      </div>
  )
}