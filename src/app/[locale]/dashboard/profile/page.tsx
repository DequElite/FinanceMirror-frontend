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
import { useTranslations } from "next-intl"
import {ApiException} from "@/types/response/ApiException";

export default function ProfilePage() {
    const t = useTranslations('Profile')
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
        onSuccess: () => {
            addMessageBox({
                type: "info",
                desc: "If user exists, email sent",
            })
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {

                    default:
                        addMessageBox({
                            type: "error",
                            desc: "Something went wrong. Try again",
                        });
                        break
                }

                return;
            }

            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            });
        }
    });

    /*const {mutate: subscriptionMutate, isPending: subscriptionIsPending} = useMutation({
        mutationFn: () => profileService.(),
        onSuccess: (data: any) => {
            window.location.href = data;
        },
        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {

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
        }
    });*/

    const subscription = profile?.subscription ?? null;
    const email = profile?.email ?? "";

    const isExpired = subscription?.status === SubscriptionStatus.EXPIRED;
    const isActive = subscription?.status === SubscriptionStatus.ACTIVE;

    const subscriptionType = subscription?.type ?? SubscriptionType.TRIAL;

    const TYPE_LABELS: Record<SubscriptionType, string> = {
        [SubscriptionType.TRIAL]: t('typeTrial'),
        [SubscriptionType.PREMIUM]: t('typePremium'),
    }

    const STATUS_LABELS: Record<SubscriptionStatus, string> = {
        [SubscriptionStatus.ACTIVE]: t('statusActive'),
        [SubscriptionStatus.EXPIRED]: t('statusExpired'),
        [SubscriptionStatus.CANCELED]: t('statusCancelled'),
    }

    const fmtDate = (date?: string) =>
        date ? new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—"

    const handleResetPassword = () => {
        mutate({ email });
    }

    /*const handleUpdateSubscription = () => {
        subscriptionMutate();
    }*/

    return (
        <section className={profileStyles.main}>
            <header className={profileStyles.header}>
                <h2>{t('title')}</h2>
            </header>

            <div className={profileStyles.panel}>
                <div className={profileStyles.panelTitle}>
                    <Crown size={20} className={profileStyles.crownIcon} />
                    <h3>{t('subscription')}</h3>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>{t('type')}</span>
                    <span className={profileStyles.typeBadge}>
                        {TYPE_LABELS[subscriptionType] ?? subscriptionType}
                    </span>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>{t('expires')}</span>
                    <span className={profileStyles.rowValue}>
                        {fmtDate(subscription?.expires_at)}
                    </span>
                </div>

                <div className={profileStyles.row}>
                    <span className={profileStyles.rowLabel}>{t('status')}</span>
                    <span className={isActive ? profileStyles.statusActive : profileStyles.statusExpired}>
                        {subscription?.status !== undefined
                            ? (STATUS_LABELS[subscription.status] ?? subscription.status)
                            : "—"
                        }
                    </span>
                </div>

                {/*isExpired && (
                    <div className={profileStyles.upgradeCta}>
                        <div className={profileStyles.upgradeCtaIcon}>
                            <Sparkles size={18} />
                        </div>
                        <div className={profileStyles.upgradeCtaText}>
                            <strong>{t('expiredTitle')}</strong>
                            <p>{t('expiredDesc')}</p>
                        </div>
                        <button
                            className={profileStyles.upgradeButton}
                            onClick={handleUpdateSubscription}
                            disabled={subscriptionIsPending}
                            type="button"
                        >
                            {subscriptionIsPending ? t('processing') : t('upgradeButton')}
                        </button>
                    </div>
                )*/}
            </div>

            <div className={profileStyles.panel}>
                <div className={profileStyles.panelTitle}>
                    <Mail size={20} className={profileStyles.mailIcon} />
                    <h3>{t('resetPassword')}</h3>
                </div>

                <Button
                    text={t('sendEmail')}
                    onClick={() => handleResetPassword()}
                    disabled={isPending}
                    type="button"
                />
            </div>
        </section>
    )
}