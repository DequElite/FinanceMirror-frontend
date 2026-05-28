'use client'

import styles from "@/app/(auth)/styles.module.scss";
import Input, {SelectInput} from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import {SubmitHandler, useForm} from "react-hook-form";
import {SignUpSchema, SignUpSchemaType} from "@/api/schemas/auth.schema";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation} from "@tanstack/react-query";
import {authService} from "@/api/services/Auth.service";
import {SignUpResponse} from "@/types/Response.type";
import {AxiosError} from "axios";
import {SetAccessToken} from "@/utils/accessToken.util";
import {useRouter} from "next/navigation";
import {CATEGORY_OPTIONS} from "@/types/category.enum";
import {CURRENCY_OPTIONS} from "@/types/currency.enum";

export default function SignUp() {
    const router = useRouter();

    const {register, handleSubmit, formState: {errors}} = useForm<SignUpSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(SignUpSchema)
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (data: SignUpSchemaType) => authService.signUp(data),
        onSuccess: (data: SignUpResponse) => {
            console.debug(data);

            SetAccessToken(data.accessToken);

            router.push("/dashboard");
        },
        onError: (err: AxiosError) => {
            console.error("Sign up error: ", err);
        }
    });

    const onSubmit: SubmitHandler<SignUpSchemaType> = (values: SignUpSchemaType) => {
        mutate(values);
    }

    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header} style={{width:'100%', minHeight:'5vh'}}>
                    <h1>
                        Create your account
                    </h1>
                </header>
                <section className={styles.inputs}>
                    <Input
                        type="email"
                        label="Email"
                        placeholder="example@example.com"
                        isError={!!errors.email}
                        errorText={typeof errors.email?.message === 'string' ? errors.email.message : ''}
                        {...register('email')}
                    />
                    <Input
                        type="password"
                        label="Password"
                        placeholder="Enter your password"
                        isError={!!errors.password}
                        errorText={typeof errors.password?.message === 'string' ? errors.password.message : ''}
                        {...register('password')}
                    />
                    <Input
                        type="number"
                        label="Salary"
                        placeholder="Enter your month salary"
                        isError={!!errors.salary}
                        errorText={typeof errors.salary?.message === 'string' ? errors.salary.message : ''}
                        {...register("salary", { valueAsNumber: true })}
                    />
                    <SelectInput
                        options={CURRENCY_OPTIONS}
                        label="Currency"
                        placeholder="Enter your salary currency"
                        isError={!!errors.currency}
                        errorText={typeof errors.currency?.message === 'string' ? errors.currency.message : ''}
                        {...register('currency')}
                    />
                </section>
                <section className={styles.buttons}>
                    <Button
                        text="Create account"
                        onClick={() => {}}
                        disabled={isPending}
                        type={"submit"}
                    />
                    <Link href="/login">
                        Back to <strong>Sign In</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}