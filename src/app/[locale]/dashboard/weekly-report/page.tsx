'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import Button from "@/components/ui/Button"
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

export default function WeeklyReportPage() {
    const t = useTranslations('WeeklyReport');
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

        /*const { data: dashboard } = useQuery<Dashboard | undefined>({
        queryKey: ["dashboard"],
        queryFn: () => dashboardService.getDashboard({
            latest_report: {
                weekly_spending: true,
                spent_percent_of_salary: true,
                daily_limit: true,
                report_balance: true,
                average_daily_spending: true,
                expensive_category: true,
                expenditure_rate: true,
                leak_problem: true,
                advice: true,
            }
        })
    })*/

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
                advice: true
            }
        })
    })

    const { mutate: createReport, isPending } = useMutation({
        mutationFn: () => reportService.create(),
        onSuccess: () => {
            console.debug("Create Report");
        },
        onError: (err: AxiosError) => {
            console.error("WeeklyReportPage create report error:", err)
        }
    })


    const sumByCategory = (spendings: Spending[], category: string) => {
        return spendings
            .filter(s => s.category === category)
            .reduce((acc, s) => acc + s.price, 0)
    }

    const fmt = (n: number) =>  {
        return n.toLocaleString("uk-UA");
    }

    const reportsList = (reports?.reports ?? []).slice().reverse();

    const salary         = profile?.monthSalary ?? 0
    const currency         = profile?.currency ?? 0

    const spendingsList      = spendings?.spendings ?? []

    /*const spendingsList      = spendings?.spendings ?? []
    const salary         = profile?.monthSalary ?? 0
    const currency         = profile?.currency ?? 0

    const spentPercentOfSalary = report?.spentPercentOfSalary ?? 0;
    const averageDailySpending = report?.averageDailySpending ?? 0;
    const dailyLimit = report?.dailyLimit ?? 0;
    const balance = report?.reportBalance ?? 0;

    const expensiveCategory     = report?.expensiveCategory ?? ""
    const expensiveCategorySum  = expensiveCategory
        ? sumByCategory(spendingsList, expensiveCategory)
        : 0*/

    console.debug(reports)

    return (
        <>
            <section className={styles.main}>
                <header
                    className={styles.header}
                    style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}
                >
                    <div>
                        <h2>{t('title')}</h2>
                        <p>{t('subtitle')}</p>
                    </div>
                    <div className="w-[15%] max-[700px]:w-[40%]">
                        <Button
                            text={
                                isPending
                                    ? t('creatingButton')
                                    : t('createButton')
                            }
                            onClick={() => createReport()}
                            disabled={isPending}
                        />
                    </div>
                </header>

                <ul className="w-full flex justify-start items-center flex-col gap-4">
                    {
                        reportsList.map(report => (
                            <li
                                key={report.id}
                                className="w-full shrink-0 rounded-2xl flex justify-start flex-col items-start p-4 gap-6"
                                style={{ boxShadow: "0 0 50px rgb(0 0 0 / 0.15)" }}
                            >
                                {
                                    //todo: потом доделать даты
                                    /*<div className="flex justify-between items-start flex-col gap-1">
                                    <h3 className="text-[1.1rem] font-semibold">
                                        {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                                    </h3>
                                    <p className="font-medium text-[#65758B] text-sm">
                                        {report?.createdAt
                                            ? new Date(report.createdAt).toLocaleDateString("uk-UA")
                                            : "—"
                                        } {t('reportWord')}
                                    </p>
                                </div>*/
                                }

                                <div className="flex justify-between items-start flex-col gap-1">
                                    <h3 className="text-[1.1rem] font-semibold">
                                        {report.type}
                                    </h3>
                                </div>

                                <div className={styles.board}>
                                    <ul className={styles.cards}>
                                        <li className={`${styles.card} ${styles.dark}`}>
                                            <p>{t('spentPerWeek')}</p>
                                            <div>
                                                <strong>{fmt(report.weeklySpending)} ({currency})</strong>
                                                <p>{t('spentFrom', { salary: fmt(salary), currency })}</p>
                                            </div>
                                        </li>

                                        <li className={`${styles.card} ${styles.dark}`}>
                                            <p>{t('mostExpensiveCategory')}</p>
                                            <div>
                                                <strong>
                                                    {report.expensiveCategory
                                                        ? report.expensiveCategory.charAt(0).toUpperCase() + report.expensiveCategory.slice(1).toLowerCase()
                                                        : t('empty')
                                                    }
                                                </strong>
                                                <p>{t('paid')} {fmt(report.expensiveCategory
                                                    ? sumByCategory(spendingsList, report.expensiveCategory)
                                                    : 0)} {t('from')} {report.weeklySpending}</p>
                                            </div>
                                        </li>

                                        <li className={`${styles.card} ${styles.dark}`}>
                                            <p>{t('spentPercent')}</p>
                                            <div>
                                                <strong>{report.spentPercentOfSalary}%</strong>
                                                <p>{t('spentPercentSub')}</p>
                                            </div>
                                        </li>
                                        <li className={`${styles.card} ${styles.dark}`}>
                                            <p>{"Finance Result"}</p>
                                            <div>
                                                <strong>{report.financeResult}</strong>
                                                <p>{"For current report"}</p>
                                            </div>
                                        </li>
                                    </ul>

                                    <ul className={styles.cards}>
                                        <li className={`${styles.card} ${styles.light}`}>
                                            <p>{t('averageSpending')}</p>
                                            <div>
                                                <strong>{report.averageDailySpending} ({currency})</strong>
                                                <p>{t('averageSpendingSub')}</p>
                                            </div>
                                        </li>

                                        <li className={`${styles.card} ${styles.light}`}>
                                            <p>{t('dailyLimit')}</p>
                                            <div>
                                                <strong>{report.dailyLimit} ({currency})</strong>
                                                <p>{t('dailyLimitSub')}</p>
                                            </div>
                                        </li>

                                        <li className={`${styles.card} ${styles.light}`}>
                                            <p>{t('balance')}</p>
                                            <div>
                                                <strong>{report.reportBalance} ({currency})</strong>
                                                <p>{t('balanceSub', { date: new Date().toLocaleDateString("en-GB") })}</p>
                                            </div>
                                        </li>
                                    </ul>
                                </div>

                                {
                                    report.type == ReportType.AI && (
                                        <div className={styles.analyzed}>
                                            {report?.expenditureRate && (
                                                <p>
                                                    <strong>{t('expenditureRate')}:</strong>
                                                    {"  "}
                                                    {report.expenditureRate}
                                                </p>
                                            )}
                                            {report?.leakProblem && (
                                                <p>
                                                    <strong>{t('leakProblem')}:</strong>
                                                    {"  "}
                                                    {report.leakProblem}
                                                </p>
                                            )}
                                            {report?.advice && (
                                                <p>
                                                    <strong>{t('advice')}:</strong>
                                                    {"  "}
                                                    {report.advice}
                                                </p>
                                            )}
                                        </div>
                                    )
                                }
                            </li>
                        ))
                    }
                </ul>
            </section>
        </>
    )
}