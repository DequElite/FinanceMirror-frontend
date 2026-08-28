'use client'

import {useState} from "react"
import styles from "@/app/[locale]/dashboard/styles.module.scss"
import spendingStyles from "./spending.module.scss"
import Button from "@/components/ui/Button"
import Input, {SelectInput} from "@/components/ui/Input"
import {CreateSpendingSchema, CreateSpendingSchemaType, DeleteSpendingSchemaType} from "@/api/schemas/spending.schema"
import {SubmitHandler, useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {CATEGORY_OPTIONS} from "@/types/category.enum"
import {useMutation, useQuery} from "@tanstack/react-query"
import {spendingService} from "@/api/services/spending.service"
import {profileService} from "@/api/services/profile.service"
import Profile from "@/types/profile.type"
import {queryClient} from "@/app/providers"
import {useTranslations} from "next-intl"
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {LayoutGrid, Tag, Trash2} from "lucide-react"
import {ApiException} from "@/types/response/ApiException";
import {ErrorCode} from "@/types/response/ErrorCode.enum";

export default function MoneySpendingPage() {
    const t = useTranslations('MoneySpending')
    const [open, setOpen] = useState(false);
    const { addMessageBox } = useMessageBox();

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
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

    const { register, handleSubmit, formState: { errors } } = useForm<CreateSpendingSchemaType>({
        mode: "onChange",
        resolver: zodResolver(CreateSpendingSchema)
    })

    const { mutate, isPending } = useMutation({
        mutationFn: (data: CreateSpendingSchemaType) => spendingService.create(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["spendings"] })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.INVALID_CREDENTIALS:
                        addMessageBox({
                            type: "error",
                            desc: "Invalid credentials",
                        });
                        break;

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

    const { mutate: deleteMutation } = useMutation({
        mutationFn: (data: DeleteSpendingSchemaType) => spendingService.delete(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["spendings"] })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.SPENDING_NOT_FOUND:
                        addMessageBox({
                            type: "error",
                            desc: "Spending not found"
                        });
                        break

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

    const onSubmit: SubmitHandler<CreateSpendingSchemaType> = (values) => {
        mutate(values)
        setOpen(false)
    }

    const fmt = (n: number) =>
        n.toLocaleString("uk-UA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })

    const fmtDate = (date: Date | string) =>
        new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })

    const currency = profile?.currency ?? ""

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>{t('title')}</h2>
                        <p>{t('subtitle')}</p>
                    </div>
                    <button
                        className={spendingStyles.addButton}
                        onClick={() => setOpen(true)}
                        type="button"
                    >
                        <LayoutGrid size={16} />
                        {t('addButton')}
                    </button>
                </header>

                {spendings?.spendings && (
                    <ul className={spendingStyles.list}>
                        {spendings.spendings.map(spending => (
                            <li key={spending.id} className={spendingStyles.row}>
                                <span className={spendingStyles.tagIcon}>
                                    <Tag size={18} />
                                </span>

                                <div className={spendingStyles.info}>
                                    <span className={spendingStyles.name}>{spending.description}</span>
                                    <p>
                                        {spending.category}
                                    </p>
                                </div>

                                <div className={spendingStyles.right}>
                                    <span className={spendingStyles.date}>{fmtDate(spending.date)}</span>
                                    <span className={spendingStyles.price}>
                                        {fmt(spending.price)} ({currency})
                                    </span>
                                    <button
                                        onClick={() => deleteMutation({ id: spending.id })}
                                        className={spendingStyles.deleteButton}
                                        type="button"
                                        aria-label="Delete spending"
                                    >
                                        <Trash2 size={16} />
                                    </button>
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
                            label={t('priceLabel')}
                            placeholder={t('pricePlaceholder')}
                            isError={!!errors.price}
                            errorText={typeof errors.price?.message === 'string' ? errors.price.message : ''}
                            {...register('price')}
                        />

                        <SelectInput
                            options={CATEGORY_OPTIONS}
                            label={t('categoryLabel')}
                            placeholder={t('categoryPlaceholder')}
                            isError={!!errors.category}
                            errorText={typeof errors.category?.message === 'string' ? errors.category.message : ''}
                            {...register('category')}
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
                            text={t('createButton')}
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