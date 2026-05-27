'use client'

import styles from '../styles.module.scss';
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import {SubmitHandler, useForm} from "react-hook-form";
import {LogInSchema, LogInSchemaType} from "@/api/schemas/auth.schema";
import {zodResolver} from "@hookform/resolvers/zod";
import {useMutation} from "@tanstack/react-query";
import {authService} from "@/api/services/Auth.service";
import {LogInResponse} from "@/types/Response.type";
import {AxiosError} from "axios";
import {SetAccessToken} from "@/utils/accessToken.util";
import {useRouter} from "next/navigation";

export default function LogIn() {
    const router = useRouter();

    const {register, handleSubmit, formState: {errors}} = useForm<LogInSchemaType>({
        mode: 'onChange',
        resolver: zodResolver(LogInSchema)
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (data: LogInSchemaType) => authService.logIn(data),
        onSuccess: (data: LogInResponse) => {
            console.debug(data);

            SetAccessToken(data.accessToken);

            router.push("/dashboard");
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
        }
    });

    const onSubmit: SubmitHandler<LogInSchemaType> = (values: LogInSchemaType) => {
        mutate(values);
    }
    return (
        <>
            <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                <header className={styles.header}>
                    <Image src={"/fmi.png"} alt={"fmi"} width={90} height={90} />
                    <h1>
                        Welcome to FinanceMirror!
                    </h1>
                    <p>
                        Sign in to continue
                    </p>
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
                </section>
                <section className={styles.buttons}>
                    <Button
                        text="Sign In"
                        onClick={() => {}}
                        disabled={isPending}
                        type={"submit"}
                    />
                    <Link href="/signup">
                        Don`t have account? <strong>Sign Up</strong>
                    </Link>
                </section>
            </form>
        </>
    )
}
