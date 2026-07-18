"use client"

import styles from "@/app/[locale]/dashboard/styles.module.scss"
import Button from "@/components/ui/Button";
import {useMutation, useQuery} from "@tanstack/react-query";
import {ForgotPasswordSchemaType} from "@/api/schemas/auth.schema";
import {authService} from "@/api/services/Auth.service";
import {AxiosError} from "axios";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import Profile from "@/types/profile.type";
import {profileService} from "@/api/services/profile.service";
import {SubscriptionStatus, SubscriptionType} from "@/types/Subscription.type";

export default function ProfilePage() {
    const {addMessageBox} = useMessageBox();

    const { data: profile } = useQuery<Profile | undefined>({
        queryKey: ["profile"],
        queryFn: () => profileService.getProfile({
            email: true,
            subscription: {
                expires_at: true,
                type: true,
                status: true
            }
        })
    })

    const {mutate, isPending} = useMutation({
        mutationFn: (data: ForgotPasswordSchemaType) => authService.forgotPassword(data),
        onSuccess: (data: any) => {
            addMessageBox({
                type: "info",
                desc: "If user exists, email sent",
            })
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
            switch (err.status) {
                default:
                    addMessageBox({
                        type: "error",
                        desc: "Something went wrong. Try again",
                    })
            }
        }
    });

    const {mutate: subscriptionMutate, isPending: subscriptionIsPending} = useMutation({
        mutationFn: () => profileService.createPayment(),
        onSuccess: (data: any) => {
            console.log(data);
            window.location.href = data;
        },
        onError: (err: AxiosError) => {
            console.error("Log in error: ", err);
            switch (err.status) {
                default:
                    addMessageBox({
                        type: "error",
                        desc: "Something went wrong. Try again",
                    })
            }
        }
    });

    const subscription = profile?.subscription ?? null;
    const email = profile?.email ?? "";

    const handleResetPassword = () => {
        mutate({
            email
        });
    }

    const handleUpdateSubscription = () => {
        subscriptionMutate();
    }

    return (
        <>
            <section className={styles.main}>
                <header className={styles.header} style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", width: "100%" }}>
                    <div>
                        <h2>Profile</h2>
                        <p>{new Date().toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</p>
                    </div>
                </header>
                <section className={styles.board}>
                    <ul className={styles.cards}>
                        <li className={`${styles.card} ${styles.light}`}>
                            <p>Reset password</p>
                            <div>
                                <Button
                                    text={"Reset"}
                                    onClick={() => handleResetPassword()}
                                    disabled={isPending}
                                    type="button"
                                />
                                <p>Press button to receive an email</p>
                            </div>
                        </li>
                        <li className={`${styles.card} ${styles.light}`}>
                            <p>Your subscription</p>
                            <div>
                                {
                                    subscription?.status == SubscriptionStatus.EXPIRED
                                        ? <Button
                                            text={"Upgrade"}
                                            onClick={() => handleUpdateSubscription()}
                                            disabled={subscriptionIsPending}
                                            type="button"
                                        />
                                        : <strong>{subscription?.type ?? SubscriptionType.TRIAL}</strong>
                                }
                                <p>To {subscription?.expires_at}</p>
                            </div>
                        </li>
                    </ul>

                </section>
            </section>
        </>
    )
}