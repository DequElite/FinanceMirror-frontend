'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import balanceStyles from "./balance.module.scss"
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpdateBalanceSchema, UpdateBalanceSchemaType } from "@/api/schemas/profile.schema"
import Input, { SelectInput } from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { useMutation, useQuery } from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import { CreateSpendingResponse } from "../../../../types/response/Responses.type"
import { queryClient } from "@/app/providers"
import { AxiosError } from "axios"
import Profile from "@/types/profile.type"
import { useTranslations } from "next-intl"
import {useState} from "react";
import {UPDATE_BALANCE_TYPE_OPTIONS} from "@/types/balanceUpdate.enum";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import { Wallet, TrendingUp, LayoutGrid } from "lucide-react"
import {REPLENISHMENT_TYPE_LABELS, ReplenishmentType} from "@/types/replenishment.type"
import {ApiException} from "@/types/response/ApiException";

export default function BalancePage() {
    const t = useTranslations('Balance')
    const [open, setOpen] = useState(false)
    const { addMessageBox } = useMessageBox();

    const { register, handleSubmit, formState: { errors } } = useForm<UpdateBalanceSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(UpdateBalanceSchema)
    })

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
            balance: true,
            month_salary: true,
            currency: true,
        })
    })

    const { data: replenishments } = useQuery<Profile | undefined>({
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

    const { mutate, isPending } = useMutation({
        mutationFn: (data: UpdateBalanceSchemaType) => profileService.updateBalance(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["profile"] })
            queryClient.invalidateQueries({ queryKey: ["replenishments"] })
            queryClient.invalidateQueries({ queryKey: ["spendings"] })

            addMessageBox({
                type: "success",
                desc: "Balance updated successfully",
            })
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

    const onSubmit: SubmitHandler<UpdateBalanceSchemaType> = (values) => {
        mutate(values)
        setOpen(false)
    }

    const fmt = (n: number) =>
        n.toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

    const fmtDate = (date: Date | string) =>
        new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })

    const salary   = profile?.monthSalary ?? 0
    const currency = profile?.currency ?? ""
    const balance  = profile?.balance ?? 0

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>{t('title')}</h2>
                        <p>{t('subtitle')}</p>
                    </div>
                    <button
                        className={balanceStyles.addButton}
                        onClick={() => setOpen(true)}
                        type="button"
                    >
                        <LayoutGrid size={16} />
                        {t('updateButton')}
                    </button>
                </header>

                <div className={balanceStyles.summary}>
                    <div className={balanceStyles.balanceCard}>
                        <div className={balanceStyles.summaryLabel}>
                            <Wallet size={18} />
                            {t('currentBalance')}
                        </div>
                        <strong className={balanceStyles.summaryValue}>
                            {fmt(balance)} ({currency})
                        </strong>
                    </div>

                    <div className={balanceStyles.salaryCard}>
                        <div className={balanceStyles.summaryLabel}>
                            <TrendingUp size={18} />
                            {t('salary')}
                        </div>
                        <strong className={balanceStyles.summaryValue}>
                            {fmt(salary)} ({currency})
                        </strong>
                    </div>
                </div>

                {replenishments?.replenishment && (
                    <ul className={balanceStyles.list}>
                        {replenishments.replenishment.map(replenishment => (
                            <li key={replenishment.id} className={balanceStyles.row}>
                                <span className={balanceStyles.tagIcon}>
                                    <TrendingUp size={18} />
                                </span>

                                <div className={balanceStyles.info}>
                                    <span className={balanceStyles.name}>
                                        {replenishment.type}
                                    </span>
                                    <p className={balanceStyles.type}>{replenishment.description}</p>
                                </div>

                                <div className={balanceStyles.right}>
                                    <span className={balanceStyles.date}>{fmtDate(replenishment.date)}</span>
                                    <span className={balanceStyles.amount}>
                                        +{fmt(replenishment.amount)} ({currency})
                                    </span>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {open && (
                <>
                    <div
                        onClick={() => setOpen(false)}
                        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
                    />

                    <form
                        className="
                            fixed z-50
                            top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                            w-[90vw] max-w-[420px]
                            bg-white rounded-3xl
                            p-8 flex flex-col gap-2
                            shadow-2xl
                        "
                        onSubmit={handleSubmit(onSubmit)}
                    >
                        <h2 className="text-[1.2rem] font-semibold text-center mb-2">
                            {t('modalTitle')}
                        </h2>

                        <Input
                            type="date"
                            label={t('dateLabel')}
                            placeholder={t('datePlaceholder')}
                            isError={!!errors.date}
                            errorText={typeof errors.date?.message === 'string' ? errors.date.message : ''}
                            {...register('date')}
                        />

                        <Input
                            type="number"
                            label={t('amountLabel')}
                            placeholder={t('amountPlaceholder')}
                            isError={!!errors.amount}
                            errorText={typeof errors.amount?.message === 'string' ? errors.amount.message : ''}
                            {...register('amount')}
                        />

                        <SelectInput
                            options={UPDATE_BALANCE_TYPE_OPTIONS}
                            label={t('typeLabel')}
                            placeholder={t('typePlaceholder')}
                            isError={!!errors.type}
                            errorText={typeof errors.type?.message === 'string' ? errors.type.message : ''}
                            {...register('type')}
                        />

                        <Input
                            type="text"
                            label={t('descriptionLabel')}
                            placeholder={t('descriptionPlaceholder')}
                            isError={!!errors.description}
                            errorText={typeof errors.description?.message === 'string' ? errors.description.message : ''}
                            {...register('description')}
                        />

                        <Button
                            text={t('updateButton')}
                            onClick={() => {}}
                            disabled={isPending}
                            type="submit"
                        />

                        <button
                            onClick={() => setOpen(false)}
                            className="text-[#65758B] text-sm text-center mt-1 hover:underline cursor-pointer"
                        >
                            {t('backButton')}
                        </button>
                    </form>
                </>
            )}
        </>
    )
}