'use client'
import styles from "@/app/[locale]/(auth)/styles.module.scss";
import Input, {SelectInput} from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import Image from "next/image";
import {SubmitHandler, useForm} from "react-hook-form";
import {SignUpSchema, SignUpSchemaType} from "@/api/schemas/auth.schema";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation} from "@tanstack/react-query";
import {authService} from "@/api/services/Auth.service";
import {useRouter} from "next/navigation";
import {CURRENCY_OPTIONS} from "@/types/currency.enum";
import {useTranslations} from "next-intl";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import {DollarSign, Lock, Mail} from "lucide-react";
import {ApiException} from "@/types/response/ApiException";
import {ErrorCode} from "@/types/response/ErrorCode.enum";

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
        onSuccess: () => {
            addMessageBox({
                type: "success",
                desc: "Verification email sent",
            })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.EMAIL_ALREADY_USED:
                        addMessageBox({
                            type: "error",
                            desc: "Email already exists, try to login or another email",
                        });
                        break;

                    default:
                        addMessageBox({
                            type: "error",
                            desc: "Something went wrong. Try again",
                        });
                        break;
                }

                return;
            }

            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            });
        }
    });


    const onSubmit: SubmitHandler<SignUpSchemaType> = (values) => {
        mutate(values);
    }
    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header} style={{ width: '100%', minHeight: '5vh' }}>
                    <Image src={"/FinanceMirror_Logo.png"} alt={"fmi"} width={90} height={90} />
                    <h1>{t('title')}</h1>
                    <p>Enter your information</p>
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
                    <Input
                        type="number"
                        label={t('salaryLabel')}
                        placeholder={t('salaryPlaceholder')}
                        isError={!!errors.salary}
                        svg={<DollarSign size={20} color="#90A1B9" />}
                        errorText={typeof errors.salary?.message === 'string' ? errors.salary.message : ''}
                        {...register("salary", { valueAsNumber: true })}
                    />
                    <SelectInput
                        options={CURRENCY_OPTIONS}
                        label={t('currencyLabel')}
                        placeholder={t('currencyPlaceholder')}
                        isError={!!errors.currency}
                        svg={<DollarSign size={20} color="#90A1B9" />}
                        errorText={typeof errors.currency?.message === 'string' ? errors.currency.message : ''}
                        {...register('currency')}
                    />
                    <Button
                        text={t('submitButton')}
                        onClick={() => {}}
                        disabled={isPending}
                        type={"submit"}
                    />
                </section>
                <section className={styles.links}>

                    <Link href="/login">
                        {t('backTo')} <strong>{t('signIn')}</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}