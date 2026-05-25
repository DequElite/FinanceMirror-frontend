'use client'

import styles from "@/app/dashboard/styles.module.scss"
import Button from "@/components/ui/Button";
import {useQuery} from "@tanstack/react-query";
import Profile from "@/types/profile.type";
import {profileService} from "@/api/services/profile.service";
import {dashboardService} from "@/api/services/dashboard.service";
import Dashboard from "@/types/dashboard.type";

//todo: дописать функционал WeeklyReportPage (получение репорта и запрос на создание), и на дашборде (получение данных дашборда и другой инфы)

export default function WeeklyReportPage() {

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile(
            {
                spendings: {
                    id: true,
                    date: true,
                    price: true,
                    category: true,
                    description: true,
                }
            }
        )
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

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>Weekly report</h2>
                        <p>May 2026</p>
                    </div>
                    <div className="w-[15%] max-[700px]:w-[40%]">
                        <Button
                            text="Create report"
                            onClick={() => {}}
                            disabled={false}
                            type="button"
                        />
                    </div>
                </header>

                <div
                    className="w-full shrink-0 rounded-2xl flex justify-start flex-col items-start p-4 gap-6"
                    style={{ boxShadow: "0 0 50px rgb(0 0 0 / 0.15)" }}
                >
                    <div className="flex justify-between items-start flex-col gap-1">
                        <h3 className="text-[1.1rem] font-semibold">
                            May 4 - 10 2026
                        </h3>
                        <p className="font-medium text-[#65758B] text-sm">
                            05.05 report
                        </p>
                    </div>
                    <div className={styles.board}>
                        <ul className={styles.cards}>
                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>Spent per week</p>
                                <div>
                                    <strong>14 000</strong>
                                    <p>From 30 000</p>
                                </div>
                            </li>
                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>The most expensive category of goods</p>
                                <div>
                                    <strong>Food</strong>
                                    <p>Payed 7 000 From 14 000</p>
                                </div>
                            </li>
                            <li className={`${styles.card} ${styles.dark}`}>
                                <p>Remains</p>
                                <div>
                                    <strong>16 000</strong>
                                    <p>From 30 000</p>
                                </div>
                            </li>
                        </ul>
                    </div>
                    <div className={styles.analyzed}>
                        <p>
                            <strong>
                                Темп расходов:
                            </strong>
                            <>  </>
                            Учитывая зарплату в 30,000 ₴ в месяц, ваши недельные расходы в 970 ₴ составляют примерно 3,23% от месячного  дохода. Это довольно разумный темп, особенно если учитывать, что всё  зависит от ваших жизненных обстоятельств и обязательств. На такие суммы  не стоит ориентироваться без оглядки на нужды, но в целом, вы  контролируете свои расходы на приемлемом уровне.
                        </p>
                        <p>
                            <strong>
                                Проблема утечек:
                            </strong>
                            <>  </>
                            Учитывая зарплату в 30,000 ₴ в месяц, ваши недельные расходы в 970 ₴ составляют примерно 3,23% от месячного  дохода. Это довольно разумный темп, особенно если учитывать, что всё  зависит от ваших жизненных обстоятельств и обязательств. На такие суммы  не стоит ориентироваться без оглядки на нужды, но в целом, вы  контролируете свои расходы на приемлемом уровне.
                        </p>
                        <p>
                            <strong>
                                Конкретные советы:
                            </strong>
                            <>  </>
                            Учитывая зарплату в 30,000 ₴ в месяц, ваши недельные расходы в 970 ₴ составляют примерно 3,23% от месячного  дохода. Это довольно разумный темп, особенно если учитывать, что всё  зависит от ваших жизненных обстоятельств и обязательств. На такие суммы  не стоит ориентироваться без оглядки на нужды, но в целом, вы  контролируете свои расходы на приемлемом уровне.
                        </p>
                    </div>
                </div>
            </section>
        </>
    )
}