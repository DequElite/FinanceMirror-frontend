'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import reportStyles from "./reports.module.scss"
import {useMutation, useQuery} from "@tanstack/react-query"
import Profile from "@/types/profile.type"
import { profileService } from "@/api/services/profile.service"
import { dashboardService } from "@/api/services/dashboard.service"
import Dashboard from "@/types/dashboard.type"
import Spending from "@/types/spending.type"
import {reportService} from "@/api/services/report.service";
import {AxiosError} from "axios";
import {useTranslations} from "next-intl";
import {ReportType} from "@/types/report.type";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {queryClient} from "@/app/providers";
import { FileBarChart, Sparkles, TrendingUp, TrendingDown } from "lucide-react"

export default function WeeklyReportPage() {
    const t = useTranslations('WeeklyReport');
    const { addMessageBox } = useMessageBox();

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
            balance: true,
            month_salary: true,
            currency: true,
        })
    })

    const { data: spendings } = useQuery<Profile | undefined>({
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

    const { data: reports } = useQuery<Profile | undefined>({
        queryKey: ["reports"],
        queryFn: () => profileService.getProfile({
            reports: {
                id: true,
                type: true,
                weekly_spending: true,
                expensive_category: true,
                spent_percent_of_salary: true,
                average_daily_spending: true,
                daily_limit: true,
                report_balance: true,
                finance_result: true,
                expenditure_rate: true,
                leak_problem: true,
                advice: true,
                created_at: true
            }
        })
    })

    const { mutate: createReport, isPending } = useMutation({
        mutationFn: () => reportService.create(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["reports"] })
        },
        onError: (err: AxiosError) => {
            console.error("WeeklyReportPage create report error:", err)
            switch (err.status) {
                case 400:
                    addMessageBox({
                        type: "error",
                        desc: "Email or password are incorrect. Try again",
                    })
                case 500:
                    addMessageBox({
                        type: "error",
                        desc: "Something went wrong. Try again",
                    })
                default:
                    addMessageBox({
                        type: "error",
                        desc: "Something went wrong. Try again",
                    })
            }
        }
    })

    const sumByCategory = (spendings: Spending[], category: string) => {
        return spendings
            .filter(s => s.category === category)
            .reduce((acc, s) => acc + s.price, 0)
    }

    const fmt = (n: number) => n.toLocaleString("uk-UA")

    const reportsList = (reports?.reports ?? []).slice().reverse();

    const salary       = profile?.monthSalary ?? 0
    const currency     = profile?.currency ?? ""

    const spendingsList = spendings?.spendings ?? []

    return (
        <section className={styles.main}>
            <header
                className={styles.header}
                style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}
            >
                <div>
                    <h2>{"Reports"}</h2>
                    <p>{"Analytics and AI-reports"}</p>
                </div>
                <button
                    className={reportStyles.aiButton}
                    onClick={() => createReport()}
                    disabled={isPending}
                >
                    <Sparkles size={16} />
                    Create Ai - report
                </button>
            </header>

            <ul className={reportStyles.reportList}>
                {reportsList.map(report => {
                    const isAi = report.type === ReportType.AI
                    const isProfit = (report.financeResult ?? "").toLowerCase().includes("+")

                    return (
                        <li key={report.id} className={reportStyles.reportCard}>
                            <div className={reportStyles.reportHeader}>
                                <span className={`${reportStyles.reportIcon} ${isAi ? reportStyles.aiIcon : reportStyles.systemIcon}`}>
                                    {isAi ? <Sparkles size={18} /> : <FileBarChart size={18} />}
                                </span>
                                <div>
                                    <h3>{isAi ? "AI-Report" : "System Report"}</h3>
                                    <p>
                                        For {report?.created_at
                                        ? new Date(report.created_at).toLocaleDateString("uk-UA")
                                        : "—"
                                    }
                                    </p>
                                </div>
                            </div>

                            <div className={reportStyles.metaGrid}>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('spentPerWeek')}</p>
                                    <strong>{fmt(report.weeklySpending)} ({currency})</strong>
                                </div>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('mostExpensiveCategory')}</p>
                                    <strong>
                                        {report.expensiveCategory
                                            ? report.expensiveCategory.charAt(0).toUpperCase() + report.expensiveCategory.slice(1).toLowerCase()
                                            : t('empty')
                                        }
                                    </strong>
                                </div>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('spentPercent')}</p>
                                    <strong>{report.spentPercentOfSalary}%</strong>
                                </div>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('dailyLimit')}</p>
                                    <strong>{fmt(report.dailyLimit)} ({currency})</strong>
                                </div>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('dailyLimit')}</p>
                                    <strong>{fmt(report.dailyLimit)} ({currency})</strong>
                                </div>
                                <div className={reportStyles.metaItem}>
                                    <p>{t('averageSpending')}</p>
                                    <strong>{fmt(report.averageDailySpending)} ({currency})</strong>
                                </div>
                            </div>

                            {isAi && (
                                <div className={reportStyles.insights}>
                                    {report?.expenditureRate && (
                                        <div className={reportStyles.insightBlock}>
                                            <strong>{t('expenditureRate')}. </strong>
                                            {report.expenditureRate}
                                        </div>
                                    )}
                                    {report?.leakProblem && (
                                        <div className={reportStyles.insightBlock}>
                                            <strong>{t('leakProblem')}. </strong>
                                            {report.leakProblem}
                                        </div>
                                    )}
                                    {report?.advice && (
                                        <div className={reportStyles.insightBlock}>
                                            <strong>{t('advice')}. </strong>
                                            {report.advice}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className={reportStyles.footer}>
                                <div className={reportStyles.financeResult}>
                                    <p>{t('financeResult') ?? "Finance result"}</p>
                                    <span className={isProfit ? reportStyles.up : reportStyles.down}>
                                        {isProfit ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                                        {report.financeResult}
                                    </span>
                                </div>
                                <p className={reportStyles.balance}>
                                    {t('balance')}: <strong>{fmt(report.reportBalance)} ({currency})</strong>
                                </p>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}