'use client'

import { useState } from "react"
import styles from "@/app/dashboard/styles.module.scss"
import Button from "@/components/ui/Button"
import Input, {SelectInput} from "@/components/ui/Input"
import {CreateSpendingSchema, CreateSpendingSchemaType, DeleteSpendingSchemaType} from "@/api/schemas/spending.schema";
import {SubmitHandler, useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {CATEGORY_OPTIONS} from "@/types/category.enum";
import {useMutation, useQuery} from "@tanstack/react-query";
import {spendingService} from "@/api/services/spending.service";
import {CreateSpendingResponse} from "@/types/Response.type";
import {AxiosError} from "axios";
import {profileService} from "@/api/services/profile.service";
import Profile from "@/types/profile.type";
import {queryClient} from "@/app/providers";

export default function MoneySpendingPage() {
    const [open, setOpen] = useState(false);

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["spendings"],
        queryFn: () => profileService.getProfile(
            {
                currency: true,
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

    const {register, handleSubmit, formState:{errors}} = useForm<CreateSpendingSchemaType>({
        mode: "onChange",
        resolver: zodResolver(CreateSpendingSchema)
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (data: CreateSpendingSchemaType) => spendingService.create(data),
        onSuccess: (data: CreateSpendingResponse) => {
            console.debug(data);

            queryClient.invalidateQueries({
                queryKey: ["spendings"],
            })
        },
        onError: (err: AxiosError) => {
            console.error("MoneySpendingPage error: ", err);
        }
    })

    const { mutate: deleteMutation } = useMutation({
        mutationFn: (data: DeleteSpendingSchemaType) => spendingService.delete(data),
        onSuccess: (data) => {
            console.debug(data);

            queryClient.invalidateQueries({
                queryKey: ["spendings"],
            })
        },
        onError: (err: AxiosError) => {
            console.error("MoneySpendingPage (delete) error: ", err);
        }
    })

    const onSubmit: SubmitHandler<CreateSpendingSchemaType> = (values: CreateSpendingSchemaType) => {
        mutate(values);
        setOpen(false);
    }

    const currency = profile?.currency ?? "";

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>Money spending</h2>
                        <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                    </div>
                    <div className="w-[15%] max-[700px]:w-[40%]">
                        <Button
                            text="Add spending"
                            onClick={() => setOpen(true)}
                            disabled={false}
                            type="button"
                        />
                    </div>
                </header>

                {
                    profile && profile.spendings && (
                        <>
                            <ul className="w-full flex justify-start items-center flex-col gap-4">
                                {profile.spendings.map(spending => (
                                    <li
                                        key={spending.id}
                                        className="w-full shrink-0 rounded-2xl flex justify-between items-center p-4"
                                        style={{ boxShadow: "0 0 50px rgb(0 0 0 / 0.15)" }}
                                    >
                                        <div className="flex justify-between items-start flex-col gap-1">
                                            <p className="font-medium text-[#65758B] text-sm">
                                                {spending.date}
                                            </p>
                                            <h3 className="text-[1.1rem] font-semibold">{spending.description}</h3>
                                            <p className="text-[0.8rem] font-medium text-[#65758B]">
                                                {spending.category}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <p className="text-[1.4rem] font-medium text-[#65758B]">
                                                -{spending.price} ({currency})
                                            </p>
                                            <button
                                                onClick={() => deleteMutation({ id: spending.id })}
                                                className="p-2 rounded-xl text-[#65758B] hover:text-red-500 hover:bg-red-50 transition-colors duration-200 cursor-pointer"
                                                type="button"
                                                aria-label="Delete spending"
                                            >
                                                <svg
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    width="18"
                                                    height="18"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                >
                                                    <polyline points="3 6 5 6 21 6" />
                                                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                                    <path d="M10 11v6" />
                                                    <path d="M14 11v6" />
                                                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                                                </svg>
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )
                }
            </section>

            {open && (
                <>
                    <div
                        onClick={() => setOpen(false)}
                        className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[2px]"
                    />

                    <form className="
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
                            Add new spending
                        </h2>

                        <Input
                            type="date"
                            label="Date"
                            placeholder="Date"
                            isError={!!errors.date}
                            errorText={typeof errors.date?.message === 'string' ? errors.date.message : ''}
                            {...register('date')}
                        />

                        <Input
                            type="number"
                            label="Price"
                            placeholder="price"
                            isError={!!errors.price}
                            errorText={typeof errors.price?.message === 'string' ? errors.price.message : ''}
                            {...register('price')}
                        />

                        <SelectInput
                            options={CATEGORY_OPTIONS}
                            label="Category"
                            placeholder="Category"
                            isError={!!errors.category}
                            errorText={typeof errors.category?.message === 'string' ? errors.category.message : ''}
                            {...register('category')}
                        />

                        <Input
                            type="text"
                            label="Description"
                            placeholder="Description"
                            isError={!!errors.description}
                            errorText={typeof errors.description?.message === 'string' ? errors.description.message : ''}
                            {...register('description')}
                        />

                        <Button
                            text="Create spending"
                            onClick={() => {}}
                            disabled={isPending}
                            type="submit"
                        />

                        <button
                            onClick={() => setOpen(false)}
                            className="text-[#65758B] text-sm text-center mt-1 hover:underline cursor-pointer"
                        >
                            Back
                        </button>
                    </form>
                </>
            )}
        </>
    )
}