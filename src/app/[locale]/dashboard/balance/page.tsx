'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpdateBalanceSchema, UpdateBalanceSchemaType } from "@/api/schemas/profile.schema"
import Input from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { useMutation, useQuery } from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import { CreateSpendingResponse } from "@/types/Response.type"
import { queryClient } from "@/app/providers"
import { AxiosError } from "axios"
import Profile from "@/types/profile.type"
import { useTranslations } from "next-intl"

export default function BalancePage() {
    const t = useTranslations('Balance')

    const { register, handleSubmit, formState: { errors } } = useForm<UpdateBalanceSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(UpdateBalanceSchema)
    })

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile({
            balance: true,
            month_salary: true,
            currency: true,
            spendings: {
                id: true,
                date: true,
                price: true,
                category: true,
                description: true,
            }
        })
    })

    const { mutate, isPending } = useMutation({
        mutationFn: (data: UpdateBalanceSchemaType) => profileService.updateBalance(data),
        onSuccess: (data: CreateSpendingResponse) => {
            console.debug(data)
            queryClient.invalidateQueries({ queryKey: ["spendings"] })
        },
        onError: (err: AxiosError) => {
            console.error("BalancePage error: ", err)
        }
    })

    const onSubmit: SubmitHandler<UpdateBalanceSchemaType> = (values) => {
        mutate(values)
    }

    const salary   = profile?.monthSalary ?? 0
    const currency = profile?.currency ?? ""
    const balance  = profile?.balance ?? 0

    return (
        <section className={styles.main}>
            <header className={styles.header}>
                <h2>{t('title')}</h2>
                <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
            </header>

            <section className={styles.board}>
                <ul className={styles.cards}>
                    <li className={`${styles.card} ${styles.dark}`}>
                        <p>{t('currentBalance')}</p>
                        <div>
                            <strong>{balance} ({currency})</strong>
                            <p>{t('currentBalanceNow')}</p>
                        </div>
                    </li>
                    <li className={`${styles.card} ${styles.light}`}>
                        <p>{t('salary')}</p>
                        <div>
                            <strong>{salary} ({currency})</strong>
                            <p>{t('salaryEveryMonth')}</p>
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
                        {t('formTitle')}
                    </h2>

                    <Input
                        type="number"
                        label={t('amountLabel')}
                        placeholder={t('amountPlaceholder')}
                        isError={!!errors.amount}
                        errorText={typeof errors.amount?.message === 'string' ? errors.amount.message : ''}
                        {...register('amount')}
                    />

                    <Button
                        text={t('updateButton')}
                        onClick={() => {}}
                        disabled={isPending}
                        type="submit"
                    />
                </form>
            </section>
        </section>
    )
}