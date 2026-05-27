'use client'

import styles from "@/app/dashboard/styles.module.scss"
import Button from "@/components/ui/Button"
import {useMutation, useQuery} from "@tanstack/react-query"
import Profile from "@/types/profile.type"
import { profileService } from "@/api/services/profile.service"
import { dashboardService } from "@/api/services/dashboard.service"
import Dashboard from "@/types/dashboard.type"
import Spending from "@/types/spending.type"
import {reportService} from "@/api/services/report.service";
import {AxiosError} from "axios";

export default function WeeklyReportPage() {

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile({
            month_salary: true,
            spendings: {
                id: true,
                date: true,
                price: true,
                category: true,
                description: true,
            }
        })
    })

    const { data: dashboard } = useQuery<Dashboard | undefined>({
        queryKey: ["dashboard"],
        queryFn: () => dashboardService.getDashboard({
            latest_report: {
                weekly_spending: true,
                expensive_category: true,
                remains: true,
                expenditure_rate: true,
                leak_problem: true,
                advice: true,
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

    const report         = dashboard?.latest_report
    const spendings      = profile?.spendings ?? []
    const salary         = profile?.monthSalary ?? 0

    const expensiveCategory     = report?.expensiveCategory ?? ""
    const expensiveCategorySum  = expensiveCategory
        ? sumByCategory(spendings, expensiveCategory)
        : 0

    const weeklySpending = report?.weeklySpending ?? 0
    const remains        = report?.remains ?? 0

    return (
        <>
            <section className={styles.main}>
                <header
                    className={styles.header}
                    style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}
                >
                    <div>
                        <h2>Weekly report</h2>
                        <p>Ai - analyze</p>
                    </div>
                    <div className="w-[15%] max-[700px]:w-[40%]">
                        <Button
                            text={isPending ? "Creating..." : "Create report"}
                            onClick={() => createReport()}
                            disabled={isPending}
                        />
                    </div>
                </header>

                <div
                    className="w-full shrink-0 rounded-2xl flex justify-start flex-col items-start p-4 gap-6"
                    style={{ boxShadow: "0 0 50px rgb(0 0 0 / 0.15)" }}
                >
                    <div className="flex justify-between items-start flex-col gap-1">
                        <h3 className="text-[1.1rem] font-semibold">
                            {new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}
                        </h3>
                        <p className="font-medium text-[#65758B] text-sm">
                            {report?.createdAt
                                ? new Date(report.createdAt).toLocaleDateString("uk-UA")
                                : "—"
                            } report
                        </p>
                    </div>

                    <div className={styles.board}>
                        <ul className={styles.cards}>
                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>Spent per week</p>
                                <div>
                                    <strong>{fmt(weeklySpending)}</strong>
                                    <p>From {fmt(salary)}</p>
                                </div>
                            </li>

                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>The most expensive category</p>
                                <div>
                                    <strong>
                                        {expensiveCategory
                                            ? expensiveCategory.charAt(0).toUpperCase() +
                                            expensiveCategory.slice(1).toLowerCase()
                                            : "—"
                                        }
                                    </strong>
                                    <p>
                                        Paid {fmt(expensiveCategorySum)} from {fmt(weeklySpending)}
                                    </p>
                                </div>
                            </li>

                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>Remains</p>
                                <div>
                                    <strong>{fmt(remains)}</strong>
                                    <p>From {fmt(salary)}</p>
                                </div>
                            </li>
                        </ul>
                    </div>

                    <div className={styles.analyzed}>
                        {report?.expenditureRate && (
                            <p>
                                <strong>Expenditure rate:</strong>
                                {"  "}
                                {report.expenditureRate}
                            </p>
                        )}
                        {report?.leakProblem && (
                            <p>
                                <strong>Leak problem:</strong>
                                {"  "}
                                {report.leakProblem}
                            </p>
                        )}
                        {report?.advice && (
                            <p>
                                <strong>Advice:</strong>
                                {"  "}
                                {report.advice}
                            </p>
                        )}
                    </div>
                </div>
            </section>
        </>
    )
}