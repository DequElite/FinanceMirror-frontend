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
import { LogInResponse } from "@/types/Response.type";
import { AxiosError } from "axios";
import { SetAccessToken } from "@/utils/accessToken.util";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

export default function LogIn() {
    const t = useTranslations('LogIn');
    const router = useRouter();
    const { register, handleSubmit, formState: { errors } } = useForm<LogInSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(LogInSchema)
    });
    const { mutate, isPending } = useMutation({
        mutationFn: (data: LogInSchemaType) => authService.logIn(data),
        onSuccess: (data: LogInResponse) => {
            SetAccessToken(data.accessToken);
            router.push("/dashboard");
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
        }
    });
    const onSubmit: SubmitHandler<LogInSchemaType> = (values) => {
        mutate(values);
    }
    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header}>
                    <Image src={"/fmi.png"} alt={"fmi"} width={90} height={90} />
                    <h1>{t('title')}</h1>
                    <p>{t('subtitle')}</p>
                </header>
                <section className={styles.inputs}>
                    <Input
                        type="email"
                        label={t('emailLabel')}
                        placeholder={t('emailPlaceholder')}
                        isError={!!errors.email}
                        errorText={typeof errors.email?.message === 'string' ? errors.email.message : ''}
                        {...register('email')}
                    />
                    <Input
                        type="password"
                        label={t('passwordLabel')}
                        placeholder={t('passwordPlaceholder')}
                        isError={!!errors.password}
                        errorText={typeof errors.password?.message === 'string' ? errors.password.message : ''}
                        {...register('password')}
                    />
                </section>
                <section className={styles.buttons}>
                    <Button
                        text={t('submitButton')}
                        onClick={() => {}}
                        disabled={isPending}
                        type={"submit"}
                    />
                    <Link href="/signup">
                        {t('noAccount')} <strong>{t('signUp')}</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}