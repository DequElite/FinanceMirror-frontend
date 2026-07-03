'use client'
import styles from "@/app/[locale]/(auth)/styles.module.scss";
import Input, { SelectInput } from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { SubmitHandler, useForm } from "react-hook-form";
import { SignUpSchema, SignUpSchemaType } from "@/api/schemas/auth.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/api/services/Auth.service";
import { SignUpResponse } from "@/types/Response.type";
import { AxiosError } from "axios";
import { SetAccessToken } from "@/utils/accessToken.util";
import { useRouter } from "next/navigation";
import { CURRENCY_OPTIONS } from "@/types/currency.enum";
import { useTranslations } from "next-intl";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";

export default function SignUp() {
    const t = useTranslations('SignUp');
    const router = useRouter();
    const { addMessageBox } = useMessageBox();

    const { register, handleSubmit, formState: { errors } } = useForm<SignUpSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(SignUpSchema)
    });
    const { mutate, isPending } = useMutation({
        mutationFn: (data: SignUpSchemaType) => authService.signUp(data),
        onSuccess: (data: SignUpResponse) => {
            SetAccessToken(data.accessToken);
            router.push("/dashboard");

            addMessageBox({
                type: "success",
                desc: "Verification email sent",
            })
        },
        onError: (err: AxiosError) => {
            console.error("Sign up error: ", err);
            switch (err.status) {
                case 400:
                    addMessageBox({
                        type: "error",
                        desc: "Email already taken",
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
    const onSubmit: SubmitHandler<SignUpSchemaType> = (values) => {
        mutate(values);
    }
    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header} style={{ width: '100%', minHeight: '5vh' }}>
                    <h1>{t('title')}</h1>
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
                    <Input
                        type="number"
                        label={t('salaryLabel')}
                        placeholder={t('salaryPlaceholder')}
                        isError={!!errors.salary}
                        errorText={typeof errors.salary?.message === 'string' ? errors.salary.message : ''}
                        {...register("salary", { valueAsNumber: true })}
                    />
                    <SelectInput
                        options={CURRENCY_OPTIONS}
                        label={t('currencyLabel')}
                        placeholder={t('currencyPlaceholder')}
                        isError={!!errors.currency}
                        errorText={typeof errors.currency?.message === 'string' ? errors.currency.message : ''}
                        {...register('currency')}
                    />
                </section>
                <section className={styles.buttons}>
                    <Button
                        text={t('submitButton')}
                        onClick={() => {}}
                        disabled={isPending}
                        type={"submit"}
                    />
                    <Link href="/login">
                        {t('backTo')} <strong>{t('signIn')}</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}