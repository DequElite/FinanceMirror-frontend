"use client";

import { Suspense } from "react";
import styles from "../styles.module.scss";
import { SubmitHandler, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    VerifyUserSchema,
    VerifyUserSchemaType
} from "@/api/schemas/auth.schema";
import Image from "next/image";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { useMessageBox } from "@/context/MessageBox/useMessageBox";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/api/services/Auth.service";
import { SignUpResponse } from "../../../../types/response/Responses.type";
import { SetAccessToken } from "@/utils/accessToken.util";
import { AxiosError } from "axios";
import { Mail } from "lucide-react";

function VerifyPageContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { addMessageBox } = useMessageBox();

    const {
        register,
        formState: { errors },
        handleSubmit
    } = useForm<VerifyUserSchemaType>({
        mode: "onChange",
        resolver: zodResolver(VerifyUserSchema),
    });

    const { mutate, isPending } = useMutation({
        mutationFn: (data: VerifyUserSchemaType) =>
            authService.verifyUser(data),

        onSuccess: (data: SignUpResponse) => {
            SetAccessToken(data.accessToken);
            router.push("/dashboard");

            addMessageBox({
                type: "success",
                desc: "Welcome!",
            });
        },

        onError: (err: AxiosError) => {
            console.error("Sign up error: ", err);

            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            });
        }
    });

    const onSubmit: SubmitHandler<VerifyUserSchemaType> = (data) => {
        const token = searchParams.get("token");

        if (!token) {
            addMessageBox({
                type: "error",
                desc: "Verification token is missing",
            });
            return;
        }

        mutate({
            ...data,
            token,
        });
    };

    return (
        <form
            className={styles.form}
            onSubmit={handleSubmit(
                onSubmit,
                (errors) => {
                    console.log("Validation errors:", errors);
                }
            )}
        >
            <header
                className={styles.header}
                style={{ width: "100%", minHeight: "5vh" }}
            >
                <Image
                    src="/FinanceMirror_Logo.png"
                    alt="fmi"
                    width={90}
                    height={90}
                />

                <h1>Verify your account</h1>
            </header>

            <section className={styles.inputs}>
                <Input
                    type="text"
                    label="Code"
                    placeholder="Enter the code from your email"
                    isError={!!errors.code}
                    svg={<Mail size={20} color="#90A1B9" />}
                    errorText={
                        typeof errors.code?.message === "string"
                            ? errors.code.message
                            : ""
                    }
                    {...register("code")}
                />

                <Button
                    text="Continue"
                    onClick={() => {}}
                    disabled={isPending}
                    type="submit"
                />
            </section>
        </form>
    );
}

export default function VerifyPage() {
    return (
        <Suspense fallback={null}>
            <VerifyPageContent />
        </Suspense>
    );
}