'use client'

import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {SubmitHandler, useForm} from "react-hook-form";
import {ForgotPasswordSchema, ForgotPasswordSchemaType} from "@/api/schemas/auth.schema";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation} from "@tanstack/react-query";
import {authService} from "@/api/services/Auth.service";
import {AxiosError} from "axios";
import styles from "@/app/[locale]/(auth)/styles.module.scss";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import Image from "next/image";
import { Mail } from "lucide-react";
import {ApiException} from "@/types/response/ApiException";

export default function ForgotPasswordPage() {
    const {addMessageBox} = useMessageBox();

    const {register, handleSubmit, formState: {errors}} = useForm<ForgotPasswordSchemaType>({
        mode: "onChange",
        resolver: zodResolver(ForgotPasswordSchema)
    });

    const {mutate, isPending} = useMutation({
        mutationFn: (data: ForgotPasswordSchemaType) => authService.forgotPassword(data),
        onSuccess: () => {
            addMessageBox({
                type: "info",
                desc: "If user exists, email sent",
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
                        break
                }

                return;
            }

            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            });
        }
    });

    const onSubmit: SubmitHandler<ForgotPasswordSchemaType> = (values) => {
        mutate(values);

    }

    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header}>
                    <Image src={"/FinanceMirror_Logo.png"} alt={"fmi"} width={90} height={90} />
                    <h1>Forgot password?</h1>
                    <p>Enter your email to receive an email</p>
                </header>
                <section className={styles.inputs}>
                    <Input
                        type="email"
                        label={"Email"}
                        placeholder={"enter email address"}
                        isError={!!errors.email}
                        svg={<Mail size={20} color="#90A1B9" />}
                        errorText={typeof errors.email?.message === 'string' ? errors.email.message : ''}
                        {...register('email')}
                    />
                    <Button
                        text={"Send"}
                        onClick={() => {
                            isPending && addMessageBox({type: "warning", desc: "Pending"})
                        }}
                        disabled={isPending}
                        type={"submit"}
                    />
                </section>
                <section className={styles.links}>
                    <Link href="/login">
                        Back To <strong>Sign In</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}