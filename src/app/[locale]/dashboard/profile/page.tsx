"use client"

import profileStyles from "./profile.module.scss"
import {useMutation, useQuery} from "@tanstack/react-query";
import {ForgotPasswordSchemaType} from "@/api/schemas/auth.schema";
import {authService} from "@/api/services/Auth.service";
import {AxiosError} from "axios";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import Profile from "@/types/profile.type";
import {profileService} from "@/api/services/profile.service";
import {SubscriptionStatus, SubscriptionType} from "@/types/Subscription.type";
import { Crown, Mail, Sparkles } from "lucide-react"
import Button from "@/components/ui/Button";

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

    const isExpired = subscription?.status === SubscriptionStatus.EXPIRED;
    const isActive = subscription?.status === SubscriptionStatus.ACTIVE;

    const fmtDate = (date?: string) =>
        date ? new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—"

    const handleResetPassword = () => {
        mutate({ email });
    }

    const handleUpdateSubscription = () => {
        subscriptionMutate();
    }

    return (
        <section className={profileStyles.main}>
            <header className={profileStyles.header}>
                <h2>Profile</h2>
            </header>

            <div className={profileStyles.panel}>
                <div className={profileStyles.panelTitle}>
                    <Crown size={20} className={profileStyles.crownIcon} />
                    <h3>Subscription</h3>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>Type</span>
                    <span className={profileStyles.typeBadge}>
                        {subscription?.type ?? SubscriptionType.TRIAL}
                    </span>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>Expires</span>
                    <span className={profileStyles.rowValue}>
                        {fmtDate(subscription?.expires_at)}
                    </span>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>Status</span>
                    <span className={isActive ? profileStyles.statusActive : profileStyles.statusExpired}>
                        {subscription?.status ?? "—"}
                    </span>
                </div>

                {isExpired && (
                    <div className={profileStyles.upgradeCta}>
                        <div className={profileStyles.upgradeCtaIcon}>
                            <Sparkles size={18} />
                        </div>
                        <div className={profileStyles.upgradeCtaText}>
                            <strong>Your subscription has expired</strong>
                            <p>Renew now to keep tracking your finances without interruption</p>
                        </div>
                        <button
                            className={profileStyles.upgradeButton}
                            onClick={handleUpdateSubscription}
                            disabled={subscriptionIsPending}
                            type="button"
                        >
                            {subscriptionIsPending ? "Processing…" : "Upgrade — $5 / 30 days"}
                        </button>
                    </div>
                )}
            </div>

            <div className={profileStyles.panel}>
                <div className={profileStyles.panelTitle}>
                    <Mail size={20} className={profileStyles.mailIcon} />
                    <h3>Reset password</h3>
                </div>

                <Button
                    text={"Send email"}
                    onClick={() => handleResetPassword()}
                    disabled={isPending}
                    type="button"
                />
            </div>
        </section>
    )
}