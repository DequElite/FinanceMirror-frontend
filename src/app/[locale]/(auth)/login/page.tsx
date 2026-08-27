'use client'
import styles from '../styles.module.scss';
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { SubmitHandler, useForm } from "react-hook-form";
import { LogInSchema, LogInSchemaType } from "@/api/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/api/services/Auth.service";
import { LogInResponse } from "../../../../types/response/Responses.type";
import { AxiosError } from "axios";
import { SetAccessToken } from "@/utils/accessToken.util";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import { Mail, Lock } from "lucide-react";

export default function LogIn() {
    const t = useTranslations('LogIn');
    const router = useRouter();
    const { addMessageBox } = useMessageBox();

    const { register, handleSubmit, formState: { errors } } = useForm<LogInSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(LogInSchema)
    });
    const { mutate, isPending } = useMutation({
        mutationFn: (data: LogInSchemaType) => authService.logIn(data),
        onSuccess: (data: LogInResponse) => {
            addMessageBox({
                type: "success",
                desc: "Verification email sent",
            })
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
            switch (err.status) {
                case 400:
                    addMessageBox({
                        type: "error",
                        desc: "Email or password are incorrect. Try again",
                    })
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
    });
    const onSubmit: SubmitHandler<LogInSchemaType> = (values) => {
        mutate(values);
    }
    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header}>
                    <Image src={"/FinanceMirror_Logo.png"} alt={"fmi"} width={90} height={90} />
                    <h1>{t('title')}</h1>
                    <p>{t('subtitle')}</p>
                </header>
                <section className={styles.inputs}>
                    <Input
                        type="email"
                        label={t('emailLabel')}
                        placeholder={t('emailPlaceholder')}
                        isError={!!errors.email}
                        svg={<Mail size={20} color="#90A1B9" />}
                        errorText={typeof errors.email?.message === 'string' ? errors.email.message : ''}
                        {...register('email')}
                    />
                    <Input
                        type="password"
                        label={t('passwordLabel')}
                        placeholder={t('passwordPlaceholder')}
                        isError={!!errors.password}
                        svg={<Lock size={20} color="#90A1B9" />}
                        errorText={typeof errors.password?.message === 'string' ? errors.password.message : ''}
                        {...register('password')}
                    />
                    <Button
                        text={t('submitButton')}
                        onClick={() => {isPending && addMessageBox({type: "warning", desc: "Pending"})}}
                        disabled={isPending}
                        type={"submit"}
                    />
                </section>
                <section className={styles.links}>
                    <Link href="/signup">
                        {t('noAccount')} <strong>{t('signUp')}</strong>
                    </Link>
                    <Link href="/forgot-password">
                        Forgot password? <strong>Reset</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}