'use client'

import styles from "./styles.module.scss"
import ExpensesChart from "@/components/layout/ExpensesChart"
import CategoryChart from "@/components/layout/CategoryChart"
import {useMutation, useQuery} from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import { dashboardService } from "@/api/services/dashboard.service"
import Profile from "@/types/profile.type"
import Dashboard from "@/types/dashboard.type"
import Spending from "@/types/spending.type"
import {useLocale, useTranslations} from "next-intl"
import Replenishment from "@/types/replenishment.type";
import BalanceChart from "@/components/layout/BalanceChart";
import {Suspense, useEffect, useState} from "react";
import Loading from "@/components/layout/Loading/Loading"
import {
    TrendingDown,
    TrendingUp,
    Ban,
    Calendar,
    Gauge,
    Trophy,
    CircleDollarSign,
    LucideIcon, ArrowUpRight, Sparkles, Subtitles, Wallet,
} from "lucide-react"
import {useSearchParams} from "next/navigation";
import {queryClient} from "@/app/providers";
import Link from "next/link";
import Input, {SelectInput} from "@/components/ui/Input";
import {CATEGORY_OPTIONS} from "@/types/category.enum";
import Button from "@/components/ui/Button";
import {SubmitHandler, useForm} from "react-hook-form";
import {CreateSpendingSchema, CreateSpendingSchemaType, DeleteSpendingSchemaType} from "@/api/schemas/spending.schema";
import {zodResolver} from "@hookform/resolvers/zod";
import {CanIBuyItSchema, CanIBuyItSchemaType} from "@/api/schemas/report.schema";
import {spendingService} from "@/api/services/spending.service";
import {ApiException} from "@/types/response/ApiException";
import {ErrorCode} from "@/types/response/ErrorCode.enum";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {reportService} from "@/api/services/report.service";
import {CanIBuyItResponse} from "@/types/response/Responses.type";

export default function DashboardPage() {
    return (
        <Suspense fallback={null}>
            <DashboardContent />
        </Suspense>
    );
}

function DashboardContent() {
    const t = useTranslations('Dashboard');
    const searchParams = useSearchParams();
    const [open, setOpen] = useState(false);
    const { addMessageBox } = useMessageBox();
    const locale = useLocale();

    const { register, handleSubmit, formState: { errors }, reset: resetForm } = useForm<CanIBuyItSchemaType>({
        mode: "onChange",
        resolver: zodResolver(CanIBuyItSchema)
    })

    useEffect(() => {
        const paddleTxn = searchParams.get("paddle_txn")

        if (!paddleTxn) return

        let attempts = 0
        const poll = setInterval(async () => {
            attempts++
            await queryClient.refetchQueries({ queryKey: ["subscription"] })
            const profile = queryClient.getQueryData<Profile>(["subscription"])
            const status = profile?.subscription?.status

            if (status !== "EXPIRED" || attempts >= 10) {
                clearInterval(poll)
                queryClient.invalidateQueries({ refetchType: "all" })
            }
        }, 2000)

        return () => clearInterval(poll)
    }, [searchParams])

    const { data: profile, isLoading: isProfileLoading } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
            balance: true,
            month_salary: true,
            currency: true,
        })
    })

    const { data: replenishments, isLoading: isReplenishmentsLoading } = useQuery<Profile | undefined>({
        queryKey: ["replenishments"],
        queryFn: () => profileService.getProfile({
            replenishments: {
                id: true,
                amount: true,
                description: true,
                type: true,
                date: true
            }
        })
    })

    const { data: spendings, isLoading: isSpendingsLoading } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile({
            spendings: {
                id: true,
                date: true,
                price: true,
                category: true,
                description: true,
            }
        })
    })

    const { data: dashboard, isLoading: isDashboardLoading } = useQuery<Dashboard | undefined>({
        queryKey: ["dashboard"],
        queryFn: () => dashboardService.getDashboard({
            left_until_payday: true,
            latest_report: {
                daily_limit: true,
                expenditure_rate: true,
                weekly_spending: true,
                expensive_category: true,
                finance_result: true
            }
        })
    })

    const { mutate: cibiMutation, isPending, data: cibiData, reset:resetCibi } = useMutation({
        mutationFn: (data: CanIBuyItSchemaType) => reportService.canIBuyIt(data, locale),
        onSuccess: (data: CanIBuyItResponse) => {
                addMessageBox({
                    type: "success",
                    desc: ""
                })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.SPENDING_NOT_FOUND:
                        addMessageBox({
                            type: "error",
                            desc: "Spending not found"
                        });
                        break

                    default:
                        addMessageBox({
                            type: "error",
                            desc: "Something went wrong. Try again",
                        });
                }

                return;
            }

            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            });
        }
    })

    const onSubmit: SubmitHandler<CanIBuyItSchemaType> = (values) => {
        cibiMutation(
            values
        )
    };

    const closeResult = () => {
        resetCibi()
        resetForm()
    }

    const fmt = (n: number) => n.toLocaleString("uk-UA")

    const sumByCategory = (spendings: Spending[], category: string): number =>
        spendings
            .filter(s => s.category === category)
            .reduce((acc, s) => acc + s.price, 0)

    const groupByCategory = (spendings: Spending[]): { category: string; total: number }[] => {
        const map = new Map<string, number>()
        spendings.forEach(s => {
            map.set(s.category, (map.get(s.category) ?? 0) + s.price)
        })
        return Array.from(map.entries()).map(([category, total]) => ({ category, total }))
    }

    const buildBalanceChartData = (replenishments: Replenishment[]): number[] =>
        Array.from({ length: 31 }, (_, i) => i + 1).map(day =>
            replenishments
                .filter(s => new Date(s.date).getDate() === day)
                .reduce((acc, s) => acc + s.amount, 0)
        )

    const buildChartData = (spendings: Spending[]): number[] =>
        Array.from({ length: 31 }, (_, i) => i + 1).map(day =>
            spendings
                .filter(s => new Date(s.date).getDate() === day)
                .reduce((acc, s) => acc + s.price, 0)
        )

    const leftUntilPayday     = dashboard?.left_until_payday ?? 0
    const report              = dashboard?.latest_report

    const spendingsList           = spendings?.spendings ?? []

    const salary              = profile?.monthSalary ?? 0
    const currency            = profile?.currency ?? ""
    const balance             = profile?.balance ?? 0

    const spent               = report?.weeklySpending ?? 0
    const dailylimit          = report?.dailyLimit ?? 0
    const expenditureRate     = report?.expenditureRate ?? "—"
    const expensiveCategory   = report?.expensiveCategory ?? ""
    const expensiveCategorySum = expensiveCategory ? sumByCategory(spendingsList, expensiveCategory) : 0

    const chartData           = buildChartData(spendingsList)
    const categoryData        = groupByCategory(spendingsList)

    const spentPercent = salary > 0 ? Math.round((spent / salary) * 1000) / 10 : 0
    const isProfit = (dashboard?.latest_report?.financeResult ?? "").toLowerCase().includes("+")

    const todayStr = new Date().toLocaleDateString("en-GB");

    const isLoading = isProfileLoading || isReplenishmentsLoading || isSpendingsLoading || isDashboardLoading

    if (isLoading) {
        return (
            <section className={styles.main}>
                <Loading />
            </section>
        )
    }

    type CardConfig = {
        key: string
        label: string
        value: string
        sub: string
        icon: LucideIcon
        color: "blue" | "orange" | "purple" | "green" | "light-purple" | "light-green"
    }

    const cards: CardConfig[] = [
        {
            key: "spent",
            label: t('spentLabel'),
            value: `${fmt(spent)} (${currency})`,
            sub: t('spentPercentOf', { percent: spentPercent }),
            icon: TrendingDown,
            color: "blue",
        },
        {
            key: "dailyLimit",
            label: t('dailyLimitLabel'),
            value: `${fmt(dailylimit)} (${currency})`,
            sub: t('recommended'),
            icon: Ban,
            color: "orange",
        },
        {
            key: "untilPayday",
            label: t('untilPaydayLabel'),
            value: t('leftUntilPaydayValue', { days: leftUntilPayday }),
            sub: t('from31Days'),
            icon: Calendar,
            color: "purple",
        },
        {
            key: "rate",
            label: t('rateLabel'),
            value: String(expenditureRate),
            sub: t('expenditureRateSub'),
            icon: Gauge,
            color: "green",
        },
        {
            key: "topCategory",
            label: t('topCategoryLabel'),
            value: expensiveCategory
                ? expensiveCategory.toUpperCase()
                : "—",
            sub: t('paidAmount', { sum: fmt(expensiveCategorySum), currency }),
            icon: Trophy,
            color: "light-purple",
        },
        {
            key: "salary",
            label: t('salaryLabel'),
            value: `${fmt(salary)} (${currency})`,
            sub: t('monthlyIncome'),
            icon: CircleDollarSign,
            color: "green",
        },
    ]

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header}>
                    <h2>{t('title')}</h2>
                    <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                </header>

                <section className={styles.board}>

                    <div className={styles.balanceCard}>
                        <div className={styles.balanceCardTop}>
                            <p className={styles.balanceLabel}>{t('currentBalanceLabel')}</p>
                            <span className={`${styles.badge} ${isProfit ? styles.badgeUp : styles.badgeDown}`}>
                                {isProfit ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                {isProfit ? t('inProfit') : t('inLoss')}
                            </span>
                        </div>
                        <div className={styles.balanceValue}>
                            <strong>{fmt(balance)}</strong>
                            <span>{currency}</span>
                        </div>
                        <p className={styles.balanceSub}>
                            {t('spentPercentOfIncome', { percent: spentPercent })}
                        </p>
                    </div>

                    <ul className={styles.cards}>
                        {cards.map((card) => {
                            const CardIcon = card.icon
                            return (
                                <li
                                    key={card.key}
                                    className={`${styles.card} ${styles[card.color]}`}
                                >
                                    <span className={styles.cardIcon}>
                                        <CardIcon size={18} />
                                    </span>
                                    <p className={styles.cardLabel}>{card.label}</p>
                                    <div>
                                        <strong>{card.value}</strong>
                                        <p>{card.sub}</p>
                                    </div>
                                </li>
                            )
                        })}
                    </ul>

                    <div className={styles.analytics}>
                        <ExpensesChart data={chartData} />
                        <CategoryChart data={categoryData} noDataLabel={t('noSpendings')} />
                    </div>

                    <div className={styles.analytics}>
                        <BalanceChart data={buildBalanceChartData(replenishments?.replenishment ?? [])} />

                        <div className={styles.interactive}>
                            <button
                                type="button"
                                onClick={() => {setOpen(true)}}
                                className={`${styles.actionCard} ${styles['actionCard--accent']}`}
                            >
                                <span className={styles.actionCardIcon}>
                                    <Sparkles size={20} />
                                </span>
                                <span className={styles.actionCardBody}>
                                    <span className={styles.actionCardTitle}>{t('canIBuyItTitle')}</span>
                                    <span className={styles.actionCardSub}>{t('canIBuyItSub')}</span>
                                </span>
                            </button>

                            <Link
                                href={"/dashboard/weekly-report"}
                                className={`${styles.actionCard} ${styles['actionCard--plain']}`}
                            >
                                <span className={styles.actionCardMain}>
                                    <span className={styles.actionCardIcon}>
                                        <Trophy size={18} />
                                    </span>
                                    <span className={styles.actionCardBody}>
                                        <span className={styles.actionCardTitle}>{t('aiReportTitle')}</span>
                                        <span className={styles.actionCardSub}>{t('aiReportSub')}</span>
                                    </span>
                                </span>
                                <ArrowUpRight size={18} className={styles.actionCardArrow} />
                            </Link>
                        </div>
                    </div>
                </section>
            </section>

            {open && (
                <>
                    <div
                        onClick={() => {
                            setOpen(true);
                        }}
                        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
                    />

                    <form
                        className="
                            fixed z-50
                            top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                            w-[90vw] max-w-[420px]
                            bg-white rounded-3xl
                            p-8 flex flex-col gap-2
                            shadow-2xl
                        "
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <h2 className="text-[1.2rem] font-semibold text-center mb-2">
                            {t('modalTitle')}
                        </h2>

                        <Input
                            type="number"
                            label={t('priceLabel')}
                            placeholder={t('pricePlaceholder')}
                            isError={!!errors.price}
                            svg={<CircleDollarSign />}
                            errorText={
                                typeof errors.price?.message === "string"
                                    ? errors.price.message
                                    : ""
                            }
                            {...register("price", {
                                valueAsNumber: true
                            })}
                        />

                        <Input
                            type="text"
                            label={t('descriptionLabel')}
                            placeholder={t('descriptionPlaceholder')}
                            isError={!!errors.description}
                            svg={<Subtitles />}
                            errorText={typeof errors.description?.message === 'string' ? errors.description.message : ''}
                            {...register('description')}
                        />

                        <Button
                            text={t('createButton')}
                            onClick={() => {}}
                            disabled={isPending}
                            type="submit"
                        />

                        <button
                            onClick={() => setOpen(false)}
                            className="text-[#65758B] text-sm text-center mt-1 hover:underline cursor-pointer"
                        >
                            {t('backButton')}
                        </button>
                    </form>
                </>
            )}

            {cibiData && (
                <>
                    <div
                        onClick={closeResult}
                        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
                    />

                    <div
                        className="
                            fixed z-50
                            top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                            w-[90vw] max-w-[440px]
                            rounded-3xl overflow-hidden
                            shadow-[0_30px_70px_-20px_rgba(15,23,43,0.55)]
                        "
                    >
                        <div
                            className="
                                relative
                                bg-[linear-gradient(135deg,#0F172B_0%,#2F2C69_100%)]
                                px-8 pt-8 pb-7
                                flex flex-col items-center text-center
                            "
                        >
                            <div
                                className="
                                    pointer-events-none absolute inset-0
                                    bg-[radial-gradient(circle_at_15%_0%,rgba(124,109,248,0.35),transparent_55%)]
                                "
                            />

                            <span
                                className="
                                    relative z-10 w-11 h-11 rounded-2xl
                                    bg-white/10 border border-white/15
                                    flex items-center justify-center mb-4
                                    text-[#A99BFF]
                                "
                            >
                                <Sparkles size={19} />
                            </span>

                            <h2 className="relative z-10 text-white text-[1.2rem] font-bold">
                                {t('resultTitle')}
                            </h2>

                            <div
                                className="
                                    relative z-10 mt-5 w-full text-left
                                    bg-white/[0.06] border border-white/10
                                    rounded-2xl px-5 py-4
                                "
                            >
                                <p className="text-white/75 text-[13.5px] leading-relaxed">
                                    {cibiData.aiResponse}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white px-8 pt-6 pb-8 flex flex-col items-center gap-5">
                            <div className="w-full bg-[#F8F9FB] rounded-2xl px-5 py-4 flex flex-col gap-1">
                                <span className="flex items-center gap-1.5 text-[#65758B] text-xs font-medium uppercase tracking-wide">
                                    <Wallet size={13} />
                                    {t('balanceAfterLabel')}
                                </span>
                                <strong className="text-[#131226] text-[1.6rem] font-bold">
                                    {cibiData.remainingBudget} <span className="text-[#90A1B9] text-base font-medium">({currency})</span>
                                </strong>
                            </div>
                            <button
                                type="button"
                                onClick={closeResult}
                                className="text-[#65758B] text-sm hover:underline cursor-pointer"
                            >
                                {t('backButton')}
                            </button>
                        </div>
                    </div>
                </>
            )}

        </>
    )
}
