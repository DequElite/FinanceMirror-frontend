'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import {SubmitHandler, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {UpdateBalanceSchema, UpdateBalanceSchemaType} from "@/api/schemas/profile.schema";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import {CreateSpendingSchemaType} from "@/api/schemas/spending.schema";
import {useMutation, useQuery} from "@tanstack/react-query";
import {profileService} from "@/api/services/profile.service";
import {CreateSpendingResponse} from "@/types/Response.type";
import {queryClient} from "@/app/providers";
import {AxiosError} from "axios";
import Profile from "@/types/profile.type";
import Dashboard from "@/types/dashboard.type";
import {dashboardService} from "@/api/services/dashboard.service";

export default function BalancePage() {
    const { register, handleSubmit, formState: {errors} } = useForm<UpdateBalanceSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(UpdateBalanceSchema)
    })

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile({
            month_salary: true,
            currency: true,
            balance: true,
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
    })

    const { mutate, isPending } = useMutation({
        mutationFn: (data: UpdateBalanceSchemaType) => profileService.updateBalance(data),
        onSuccess: (data: CreateSpendingResponse) => {
            console.debug(data)
            queryClient.invalidateQueries({ queryKey: ["spendings", "dashboard"] })
        },
        onError: (err: AxiosError) => {
            console.error("MoneySpendingPage error: ", err)
        }
    })

    const onSubmit: SubmitHandler<UpdateBalanceSchemaType> = (values) => {
        mutate(values)
    }

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header}>
                    <h2>Balance</h2>
                    <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                </header>
                <section className={styles.board}>
                    <ul className={styles.cards}>
                        <li className={`${styles.card} ${styles.dark}`}>
                            <p>Current balance</p>
                            <div>
                                <strong>1000 (UAH)</strong>
                                <p>Now</p>
                            </div>
                        </li>
                        <li className={`${styles.card} ${styles.light}`}>
                            <p>Your salary</p>
                            <div>
                                <strong>10000 (UAH)</strong>
                                <p>Every month (planned)</p>
                            </div>
                        </li>
                    </ul>
                    <form
                        className="
                            w-[90vw] max-w-[420px]
                            bg-white rounded-3xl
                            p-7 flex flex-col gap-2
                            shadow-2xl
                        "
                        onSubmit={handleSubmit(onSubmit)}
                        >
                        <h2 className="text-[1.2rem] font-semibold text-center mb-2">
                            Update Balance
                        </h2>

                        <Input
                            type="number"
                            label={"Amount"}
                            placeholder={"Enter update amount"}
                            isError={!!errors.amount}
                            errorText={typeof errors.amount?.message === 'string' ? errors.amount.message : ''}
                            {...register('amount')}
                        />

                        <Button
                            text={"Update"}
                            onClick={() => {}}
                            disabled={isPending}
                            type="submit"
                        />
                    </form>
                </section>
            </section>
        </>
    )
}