'use client'

import styles from "./styles.module.scss"
import ExpensesChart from "@/components/layout/ExpensesChart"
import {useMutation, useQuery} from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import { dashboardService } from "@/api/services/dashboard.service"
import Profile from "@/types/profile.type"
import Dashboard from "@/types/dashboard.type"
import Spending from "@/types/spending.type"
import { useTranslations } from "next-intl"
import Replenishment from "@/types/replenishment.type";
import BalanceChart from "@/components/layout/BalanceChart";
import {useSearchParams} from "next/navigation";
import {ResetPasswordSchemaType} from "@/api/schemas/auth.schema";
import {authService} from "@/api/services/Auth.service";
import {AxiosError} from "axios";
import {CapturePaymentType} from "@/api/schemas/profile.schema";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {useEffect} from "react";
import Loading from "@/components/layout/Loading/Loading"

export default function DashboardPage() {
    const t = useTranslations('Dashboard');
    const searchParams = useSearchParams();
    const {addMessageBox} = useMessageBox();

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
            }
        })
    })

    const {mutate} = useMutation({
        mutationFn: (data: CapturePaymentType) => profileService.capturePayment(data),
        onSuccess: (data: any) => {
            addMessageBox({
                type: "success",
                desc: "Success!",
            })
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
        console.log("USE")
        const token = searchParams.getAll("token")[1];

        if (!token) {
         console.error("No token found: ", token);
         return;
        }

        console.log(token);

        mutate({
            token
        });
    }, []);

    const fmt = (n: number) => n.toLocaleString("uk-UA")

    const sumByCategory = (spendings: Spending[], category: string): number =>
        spendings
            .filter(s => s.category === category)
            .reduce((acc, s) => acc + s.price, 0)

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

    const latestSpendings = [...spendingsList]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5)

    const todayStr = new Date().toLocaleDateString("en-GB");

    const isLoading = isProfileLoading || isReplenishmentsLoading || isSpendingsLoading || isDashboardLoading

    /*if (isLoading) {
        return (
            <section className={styles.main}>
                <Loading />
            </section>
        )
    }*/ //todo: вернуть в исход после редизайна

    return (
        <section className={styles.main}>
            <header className={styles.header}>
                <h2>{t('title')}</h2>
                <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            </header>

            <section className={styles.board}>
                <div className="">

                </div>
                <ul className={styles.cards}>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>{t('balance')}</p>
                        <div>
                            <strong>{balance} ({currency})</strong>
                            <p>{t('balanceDate', { date: todayStr })}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>{t('dailyLimit')}</p>
                        <div>
                            <strong>{dailylimit} ({currency})</strong>
                            <p>{t('dailyLimitSub')}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>{t('leftUntilPayday')}</p>
                        <div>
                            <strong>{t('leftUntilPaydayValue', { days: leftUntilPayday })}</strong>
                            <p>{t('leftUntilPaydaySub')}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>{t('expenditureRate')}</p>
                        <div>
                            <strong>{expenditureRate}</strong>
                            <p>{t('expenditureRateSub')}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>{t('expensiveCategory')}</p>
                        <div>
                            <strong>
                                {expensiveCategory
                                    ? expensiveCategory.charAt(0).toUpperCase() + expensiveCategory.slice(1).toLowerCase()
                                    : "—"
                                }
                            </strong>
                            <p>{t('expensiveCategorySub', { sum: fmt(expensiveCategorySum), currency, salary: fmt(1) })}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>{t('spent')}</p>
                        <div>
                            <strong>{fmt(spent)} ({currency})</strong>
                            <p>{t('spentSub', { salary: fmt(salary), currency })}</p>
                        </div>
                    </li>
                </ul>

                <div className={styles.analytics}>
                    <ExpensesChart data={chartData} />

                    <div
                        className="w-[40%] h-[45vh] rounded-3xl p-6 bg-[#FFFFFF] flex justify-start items-start flex-col gap-6"
                        style={{ border: "1px solid #E2E4E9" }}
                    >
                        <h2 className="text-[1.1rem] font-medium">
                            {t('expensesByCategory')}
                        </h2>
                        <ul
                            className="w-full flex justify-start items-center flex-col gap-4 flex-1 min-h-0"
                            style={{ overflowY: "auto" }}
                        >
                            {latestSpendings.length === 0 && (
                                <p className="text-[#65758B] text-sm">{t('noSpendings')}</p>
                            )}
                            {latestSpendings.map((s) => (
                                <li
                                    key={s.id}
                                    className="w-full shrink-0 rounded-2xl flex justify-between items-center p-4"
                                    style={{ border: "1px solid #E2E4E9" }}
                                >
                                    <div className="flex justify-between items-start flex-col gap-1">
                                        <p className="font-medium text-[#65758B] text-sm">
                                            {new Date(s.date).toLocaleDateString("en-GB", {
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </p>
                                        <h3 className="text-[1.1rem] font-semibold">{s.description}</h3>
                                        <p className="text-[0.8rem] font-medium text-[#65758B]">
                                            {s.category.charAt(0).toUpperCase() + s.category.slice(1).toLowerCase()}
                                        </p>
                                    </div>
                                    <p className="text-[1.4rem] font-medium text-[#65758B]">
                                        -{fmt(s.price)}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
                <div className={styles.analytics}>
                    <BalanceChart data={buildBalanceChartData(replenishments?.replenishment ?? [])} />
                </div>
            </section>
        </section>
    )
}