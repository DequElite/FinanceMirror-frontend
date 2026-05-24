'use client'

import styles from "./styles.module.scss"
import ExpensesChart from "@/components/layout/ExpensesChart"

export default function DashboardPage() {
    return (
        <section className={styles.main}>
            <header className={styles.header}>
                <h2>Dashboard</h2>
                <p>May 2026</p>
            </header>

            <section className={styles.board}>
                <ul className={styles.cards}>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>Remains</p>
                        <div>
                            <strong>16 000</strong>
                            <p>From 30 000</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>Spent</p>
                        <div>
                            <strong>14 000</strong>
                            <p>From 30 000</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>Left until payday</p>
                        <div>
                            <strong>26 days</strong>
                            <p>To June First</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>The most expensive category of goods</p>
                        <div>
                            <strong>Food</strong>
                            <p>Payed 7 000 From 14 000</p>
                        </div>
                    </li>
                </ul>

                <div className={styles.analytics}>
                    <ExpensesChart />

                    <div
                        className="w-[40%] h-[45vh] rounded-3xl p-6 bg-[#FFFFFF] flex justify-start items-start flex-col gap-6"
                        style={{ border: "1px solid #E2E4E9" }}
                    >
                        <h2 className="text-[1.1rem] font-medium">
                            Expenses by category
                        </h2>
                        <ul
                            className="w-full flex justify-start items-center flex-col gap-4 flex-1 min-h-0"
                            style={{ overflowY: "auto" }}
                        >
                            {[1, 2].map((i) => (
                                <li
                                    key={i}
                                    className="w-full shrink-0 rounded-2xl flex justify-between items-center p-4"
                                    style={{ border: "1px solid #E2E4E9" }}
                                >
                                    <div className="flex justify-between items-start flex-col gap-1">
                                        <p className="font-medium text-[#65758B] text-sm">
                                            5 may 2026
                                        </p>
                                        <h3 className="text-[1.1rem] font-semibold">Meat</h3>
                                        <p className="text-[0.8rem] font-medium text-[#65758B]">
                                            Food
                                        </p>
                                    </div>
                                    <p className="text-[1.4rem] font-medium text-[#65758B]">
                                        -1000
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            </section>
        </section>
    )
}