'use client'

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import { SubmitHandler, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpdateBalanceSchema, UpdateBalanceSchemaType } from "@/api/schemas/profile.schema"
import Input, { SelectInput } from "@/components/ui/Input"
import Button from "@/components/ui/Button"
import { useMutation, useQuery } from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import { CreateSpendingResponse } from "@/types/Response.type"
import { queryClient } from "@/app/providers"
import { AxiosError } from "axios"
import Profile from "@/types/profile.type"
import { useTranslations } from "next-intl"
import {useState} from "react";
import {UPDATE_BALANCE_TYPE_OPTIONS} from "@/types/balanceUpdate.enum";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";


//todo: доделать получение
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
        onSuccess: (data: CreateSpendingResponse) => {
            console.debug(data)
            queryClient.invalidateQueries({ queryKey: ["spendings", "profile"] })

            addMessageBox({
                type: "success",
                desc: "Balance updated successfully",
            })
        },
        onError: (err: AxiosError) => {
            console.error("BalancePage error: ", err)
            switch (err.status) {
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

    const onSubmit: SubmitHandler<UpdateBalanceSchemaType> = (values) => {
        mutate(values)
    }

    const salary   = profile?.monthSalary ?? 0
    const currency = profile?.currency ?? ""
    const balance  = profile?.balance ?? 0

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>{t('title')}</h2>
                        <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                    </div>
                    <div className="w-[15%] max-[700px]:w-[40%]">
                        <Button
                            text={"Update"}
                            onClick={() => setOpen(true)}
                            disabled={false}
                            type="button"
                        />
                    </div>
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

                </section>

                {replenishments?.replenishment && (
                    <ul className="w-full flex justify-start items-center flex-col gap-4">
                        {replenishments.replenishment.map(replenishment => (
                            <li
                                key={replenishments.id}
                                className="w-full shrink-0 rounded-2xl flex justify-between items-center p-4"
                                style={{ boxShadow: "0 0 50px rgb(0 0 0 / 0.15)" }}
                            >
                                <div className="flex justify-between items-start flex-col gap-1">
                                    <p className="font-medium text-[#65758B] text-sm">{new Date(replenishment.date).toLocaleDateString()}</p>
                                    <h3 className="text-[1.1rem] font-semibold">{replenishment.description}</h3>
                                    <p className="text-[0.8rem] font-medium text-[#65758B]">{replenishment.type}</p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <p className="text-[1.4rem] font-medium text-[#65758B]">
                                        +{replenishment.amount} ({currency})
                                    </p>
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
                            label={"Date"}
                            placeholder={"Enter date"}
                            isError={!!errors.date}
                            errorText={typeof errors.date?.message === 'string' ? errors.date.message : ''}
                            {...register('date')}
                        />

                        <Input
                            type="number"
                            label={"Amount"}
                            placeholder={"Enter amount"}
                            isError={!!errors.amount}
                            errorText={typeof errors.amount?.message === 'string' ? errors.amount.message : ''}
                            {...register('amount')}
                        />

                        <SelectInput
                            options={UPDATE_BALANCE_TYPE_OPTIONS}
                            label={"Type"}
                            placeholder={"Enter Type"}
                            isError={!!errors.type}
                            errorText={typeof errors.type?.message === 'string' ? errors.type.message : ''}
                            {...register('type')}
                        />

                        <Input
                            type="text"
                            label={"Description"}
                            placeholder={"enter description"}
                            isError={!!errors.description}
                            errorText={typeof errors.description?.message === 'string' ? errors.description.message : ''}
                            {...register('description')}
                        />

                        <Button
                            text={"Update"}
                            onClick={() => {}}
                            disabled={isPending}
                            type="submit"
                        />

                        <button
                            onClick={() => setOpen(false)}
                            className="text-[#65758B] text-sm text-center mt-1 hover:underline cursor-pointer"
                        >
                            {"Back"}
                        </button>
                    </form>
                </>
            )}
        </>
    )
}

/*<form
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
                </form>*/