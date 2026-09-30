'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import historyReportStyles from "./historyReport.module.scss";
import {Sparkles} from "lucide-react";
import {useMutation, useQuery} from "@tanstack/react-query";
import Profile from "@/types/profile.type";
import {profileService} from "@/api/services/profile.service";
import Dashboard from "@/types/dashboard.type";
import {dashboardService} from "@/api/services/dashboard.service";
import {reportService} from "@/api/services/report.service";
import {queryClient} from "@/app/providers";
import {ApiException} from "@/types/response/ApiException";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";

type Metric = {
    key: string;
    label: string;
    current: number;
    difference: number;
    percent: number;
    lowerIsBetter: boolean;
};

const fmt = (n: number) => n.toLocaleString("uk-UA", { maximumFractionDigits: 2 });

const fmtSigned = (n: number) => (n > 0 ? `+${fmt(n)}` : fmt(n));

const fmtDate = (value: string | Date) => {
    const d = new Date(value);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return `${dd}.${mm}.${d.getFullYear()}`;
};

const fmtMonth = (value: string | Date) =>
    new Date(value).toLocaleDateString("en-US", { month: "long", year: "numeric" });

const getTone = (difference: number, lowerIsBetter: boolean) => {
    if (difference === 0) return historyReportStyles.neutral;
    const isGood = lowerIsBetter ? difference < 0 : difference > 0;
    return isGood ? historyReportStyles.positive : historyReportStyles.negative;
};

export default function HistoryReports() {
    const { addMessageBox } = useMessageBox();

    const {data: historyReports} = useQuery<Dashboard | undefined>({
        queryKey: ["history-reports"],
        queryFn: () => dashboardService.getDashboard({
            history_reports: {
                id: true,
                created_at: true,

                period_start_date: true,
                period_end_date: true,

                total_spent: true,
                current_balance: true,
                total_replenishments: true,
                average_daily_spending: true,

                spent_difference: true,
                spent_difference_percent: true,

                replenished_difference: true,
                replenished_difference_percent: true,

                balance_difference: true,
                balance_difference_percent: true,

                average_daily_spending_difference: true,
                average_daily_spending_difference_percent: true
            }
        })
    })

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
            balance: true,
            month_salary: true,
            currency: true,
        })
    })

    const { mutate: createHistoryReport, isPending } = useMutation({
        mutationFn: () => reportService.createHistoryReport(),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["history-reports"] })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {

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

    const historyReportsList = (historyReports?.history_reports ?? []).slice().reverse();
    const currency = profile?.currency ?? ""

    return (
        <section className={styles.main}>
            <header
                className={styles.header}
                style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}
            >
                <div>
                    <h2>{"Financial History"}</h2>
                    <p>{"Your financial history by month"}</p>
                </div>
                <button
                    className={historyReportStyles.headerButton}
                    onClick={() => createHistoryReport()}
                    disabled={isPending}
                >
                    <Sparkles size={16} />
                    {"Generate report"}
                </button>
            </header>

            <ul className={historyReportStyles.reportList}>
                {historyReportsList.map(historyReport => {
                    const metrics: Metric[] = [
                        {
                            key: "spent",
                            label: "Total spent",
                            current: historyReport.totalSpent,
                            difference: historyReport.spentDifference ?? 0,
                            percent: historyReport.spentDifferencePercent ?? 0,
                            lowerIsBetter: true,
                        },
                        {
                            key: "replenished",
                            label: "Total topped up",
                            current: historyReport.totalReplenishments,
                            difference: historyReport.replenishedDifference ?? 0,
                            percent: historyReport.replenishedDifferencePercent ?? 0,
                            lowerIsBetter: false,
                        },
                        {
                            key: "balance",
                            label: "Balance (at the end of the period)",
                            current: historyReport.currentBalance,
                            difference: historyReport.balanceDifference ?? 0,
                            percent: historyReport.balanceDifferencePercent ?? 0,
                            lowerIsBetter: false,
                        },
                        {
                            key: "daily",
                            label: "Daily spending",
                            current: historyReport.averageDailySpending,
                            difference: historyReport.averageDailySpendingDifference ?? 0,
                            percent: historyReport.averageDailySpendingDifferencePercent  ?? 0,
                            lowerIsBetter: true,
                        },
                    ];

                    return (
                        <li key={historyReport.id} className={historyReportStyles.card}>
                            <div className={historyReportStyles.cardHeader}>
                                <h3>{fmtMonth(historyReport.periodStartDate)}</h3>
                                <p>
                                    {`From ${fmtDate(historyReport.periodStartDate)} to ${fmtDate(historyReport.periodEndDate)}`}
                                </p>
                            </div>

                            <div className={historyReportStyles.tableScroll}>
                                <div className={historyReportStyles.table} role="table">
                                    <div
                                        className={`${historyReportStyles.row} ${historyReportStyles.head}`}
                                        role="row"
                                    >
                                        <span className={historyReportStyles.cell} role="columnheader">{"Metrics"}</span>
                                        <span className={historyReportStyles.cell} role="columnheader">{"Current period"}</span>
                                        <span className={historyReportStyles.cell} role="columnheader">{"Last month"}</span>
                                        <span className={historyReportStyles.cell} role="columnheader">{"Difference"}</span>
                                    </div>

                                    {metrics.map(metric => (
                                        <div key={metric.key} className={historyReportStyles.row} role="row">
                                            <span
                                                className={`${historyReportStyles.cell} ${historyReportStyles.metric}`}
                                                role="cell"
                                            >
                                                {metric.label}
                                            </span>
                                            <span
                                                className={`${historyReportStyles.cell} ${historyReportStyles.current}`}
                                                role="cell"
                                            >
                                                {`${fmt(metric.current)} (${currency})`}
                                            </span>
                                            <span
                                                className={`${historyReportStyles.cell} ${historyReportStyles.previous}`}
                                                role="cell"
                                            >
                                                {`${fmt(metric.current - metric.difference)} (${currency})`}
                                            </span>
                                            <span
                                                className={`${historyReportStyles.cell} ${historyReportStyles.difference} ${getTone(metric.difference, metric.lowerIsBetter)}`}
                                                role="cell"
                                            >
                                                {`${fmtSigned(metric.difference)} (${currency})`}
                                                <small>{`(${fmtSigned(metric.percent)}%)`}</small>
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    )
}