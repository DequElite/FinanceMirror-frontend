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
import { useTranslations } from "next-intl"
import Replenishment from "@/types/replenishment.type";
import BalanceChart from "@/components/layout/BalanceChart";
import {usePathname, useRouter, useSearchParams} from "next/navigation";
import {authService} from "@/api/services/Auth.service";
import {AxiosError} from "axios";
import {CapturePaymentType} from "@/api/schemas/profile.schema";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {Suspense, useEffect} from "react";
import Loading from "@/components/layout/Loading/Loading"
import {
    TrendingDown,
    TrendingUp,
    Ban,
    Calendar,
    Gauge,
    Trophy,
    CircleDollarSign,
    LucideIcon,
} from "lucide-react"
import {queryClient} from "@/app/providers";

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
    const {addMessageBox} = useMessageBox();
    const router = useRouter();
    const pathname = usePathname()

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

    const {mutate} = useMutation({
        mutationFn: (data: CapturePaymentType) => profileService.capturePayment(data),
        onSuccess: (data: any) => {
            addMessageBox({ type: "success", desc: "Success!" })

            queryClient.invalidateQueries({ refetchType: "all" })
            router.replace(pathname)

            let attempts = 0
            const poll = setInterval(async () => {
                attempts++

                await queryClient.refetchQueries({ queryKey: ["subscription"] })
                const profile = queryClient.getQueryData<Profile>(["subscription"])
                const status = profile?.subscription?.status

                if (status !== "EXPIRED" || attempts >= 6) {
                    clearInterval(poll)
                }
            }, 3000)
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
            switch (err.status) {
                default:
                    addMessageBox({
                        type: "error",
                        desc: "Something went wrong. Try again",
                    })
            }
        }
    });

    useEffect(() => {
        const token = searchParams.getAll("token")[1];

        if (!token) {
            return;
        }

        mutate({
            token
        });
    }, []);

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
                </div>
            </section>
        </section>
    )
}