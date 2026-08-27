"use client";

import { Suspense } from "react";
import { useMessageBox } from "@/context/MessageBox/useMessageBox";
import { SubmitHandler, useForm } from "react-hook-form";
import {
    ResetPasswordSchema,
    ResetPasswordSchemaType,
} from "@/api/schemas/auth.schema";
import Image from "next/image";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/api/services/Auth.service";
import { AxiosError } from "axios";
import styles from "@/app/[locale]/(auth)/styles.module.scss";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Lock } from "lucide-react";
import {ErrorCode} from "@/types/response/ErrorCode.enum";
import {ApiException} from "@/types/response/ApiException";

function ResetPasswordContent() {
    const { addMessageBox } = useMessageBox();
    const searchParams = useSearchParams();

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordSchemaType>({
        mode: "onChange",
        resolver: zodResolver(ResetPasswordSchema),
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (data: ResetPasswordSchemaType) =>
            authService.resetPassword(data),

        onSuccess: () => {
            addMessageBox({
                type: "success",
                desc: "Success! Back to Sign In page to log in system",
            });
        },

        onError: (err: Error) => {
            console.error("Reset password error:", err);

            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.PASSWORD_RECOVERY_NOT_FOUND:
                        addMessageBox({
                            type: "error",
                            desc: "Password recovery link is invalid",
                        });
                        break;

                    case ErrorCode.PASSWORD_RECOVERY_EXPIRED:
                        addMessageBox({
                            type: "error",
                            desc: "Password recovery link has expired",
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
        },
    });

    const onSubmit: SubmitHandler<ResetPasswordSchemaType> = (values) => {
        const token = searchParams.get("token");

        console.debug(token);

        if (!token) {
            addMessageBox({
                type: "error",
                desc: "Verification token is missing",
            });

            return;
        }

        mutate({
            ...values,
            token,
        });
    };

    return (
        <form
            className={styles.form}
            onSubmit={handleSubmit(onSubmit)}
        >
            <header className={styles.header}>
                <Image
                    src="/FinanceMirror_Logo.png"
                    alt="fmi"
                    width={90}
                    height={90}
                />

                <h1>Reset password</h1>

                <p>Enter a new password</p>
            </header>

            <section className={styles.inputs}>
                <Input
                    type="password"
                    label="Password"
                    placeholder="enter a new password"
                    isError={!!errors.password}
                    svg={<Lock size={20} color="#90A1B9" />}
                    errorText={
                        typeof errors.password?.message === "string"
                            ? errors.password.message
                            : ""
                    }
                    {...register("password")}
                />

                <Button
                    text="Send"
                    onClick={() => {
                        if (isPending) {
                            addMessageBox({
                                type: "warning",
                                desc: "Pending",
                            });
                        }
                    }}
                    disabled={isPending}
                    type="submit"
                />
            </section>

            <section className={styles.links}>
                <Link href="/login">
                    Back To <strong>Sign In</strong>
                </Link>
            </section>
        </form>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={null}>
            <ResetPasswordContent />
        </Suspense>
    );
}