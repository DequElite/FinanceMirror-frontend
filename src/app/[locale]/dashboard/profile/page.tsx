"use client"

import profileStyles from "./profile.module.scss"
import {useMutation, useQuery} from "@tanstack/react-query";
import {ForgotPasswordSchemaType, RevokeSessionSchemaType} from "@/api/schemas/auth.schema";
import {authService} from "@/api/services/Auth.service";
import {useMessageBox} from "@/context/MessageBox/useMessageBox";
import Profile from "@/types/profile.type";
import {profileService} from "@/api/services/profile.service";
import {SubscriptionStatus, SubscriptionType} from "@/types/Subscription.type";
import {Crown, LogOut, Mail, Monitor, Trash2} from "lucide-react"
import Button from "@/components/ui/Button";
import { useTranslations } from "next-intl"
import {ApiException} from "@/types/response/ApiException";
import {useRouter} from "next/navigation";
import {queryClient} from "@/app/providers";
import Session from "@/types/session.type";

export default function ProfilePage() {
    const t = useTranslations('Profile')
    const {addMessageBox} = useMessageBox();
    const router = useRouter();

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

    const { data: sessions } = useQuery<Session[]>({
        queryKey: ["sessions"],
        queryFn: () => authService.allSessions()
    });

    const {mutate: logoutMutate} = useMutation({
        mutationFn: () => authService.logout(),
        onSuccess: () => {
            localStorage.clear();
            addMessageBox({
                type: "warning",
                desc: "Logged out",
            })
            router.push("/")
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

    const {mutate: revokeSessionMutate} = useMutation({
        mutationFn: (data: RevokeSessionSchemaType) => authService.revokeSession(data),
        onSuccess: () => {
            addMessageBox({
                type: "success",
                desc: "Successfully revoked session",
            })
            queryClient.invalidateQueries({ queryKey: ["sessions"] })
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

    const subscription = profile?.subscription ?? null;
    const email = profile?.email ?? "";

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

    const parseUserAgent = (ua: string) => {
        let browser = "Unknown"
        if (ua.includes("Edg/")) browser = "Edge"
        else if (ua.includes("Firefox/")) browser = "Firefox"
        else if (ua.includes("Chrome/")) browser = "Chrome"
        else if (ua.includes("Safari/")) browser = "Safari"

        let os = "Unknown"
        if (ua.includes("Windows")) os = "Windows"
        else if (ua.includes("Mac OS")) os = "macOS"
        else if (ua.includes("Android")) os = "Android"
        else if (ua.includes("iPhone") || ua.includes("iPad")) os = "iOS"
        else if (ua.includes("Linux")) os = "Linux"

        return `${browser} • ${os}`
    }

    const fmtDate = (date?: string) =>
        date ? new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" }) : "—"

    const fmtDateTime = (date?: string) => {
        if (!date) return "—"
        const d = new Date(date)
        const day = d.toLocaleDateString("en-GB", { day: "2-digit", month: "2-digit", year: "numeric" })
        const time = d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })
        return `${day}, ${time}`
    }

    const handleResetPassword = () => {
        mutate({ email });
    }

    const handleRevoke = (sessionId: string) => {
        revokeSessionMutate({ sessionId } as RevokeSessionSchemaType)
    }

    const sessionsList = sessions ?? []

    return (
        <section className={profileStyles.main}>
            <header className={profileStyles.header}>
                <h2>{t('title')}</h2>
            </header>

            <div className={profileStyles.grid}>
                <div className={profileStyles.leftCol}>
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
                    </div>

                    <div className={`${profileStyles.panel} ${profileStyles.logoutPanel}`}>
                        <div className={profileStyles.logoutPanel__left}>
                            <span className={profileStyles.logoutPanel__icon}>
                                <LogOut size={20} />
                            </span>
                            <div>
                                <h3>{t('logoutTitle')}</h3>
                                <p>{t('logoutSubtitle')}</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            className={profileStyles.logoutButton}
                            onClick={() => logoutMutate()}
                        >
                            {t('logoutButton')}
                        </button>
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
                </div>

                <div className={profileStyles.rightCol}>
                    <div className={`${profileStyles.panel} ${profileStyles.sessionsPanel}`}>
                        <div className={profileStyles.sessionsHeader}>
                            <div className={profileStyles.panelTitle}>
                                <Monitor size={20} className={profileStyles.monitorIcon} />
                                <h3>{t('activeSessions')}</h3>
                            </div>
                            <span className={profileStyles.sessionsBadge}>
                                {t('devicesCount', { count: sessionsList.length })}
                            </span>
                        </div>

                        <div className={profileStyles.sessionsList}>
                            {sessionsList.map((session) => {
                                return (
                                    <div key={session.id} className={profileStyles.sessionItem}>
                                        <span className={profileStyles.sessionItem__icon}>
                                            <Monitor size={18} />
                                        </span>

                                        <div className={profileStyles.sessionItem__info}>
                                            <div className={profileStyles.sessionItem__top}>
                                                <strong>{parseUserAgent(session.userAgent)}</strong>
                                                <button
                                                    type="button"
                                                    className={profileStyles.revokeButton}
                                                    onClick={() => handleRevoke(session.id)}
                                                >
                                                    <Trash2 size={13} />
                                                </button>
                                            </div>
                                            <p>{t('created')}: {fmtDateTime(session.createdAt)}</p>
                                            <p>{t('ip')}: {session.ipAddress}</p>
                                            <p className={profileStyles.sessionItem__ua}>{session.userAgent}</p>
                                            <p>{t('expires')}: {fmtDateTime(session.expiresAt)}</p>
                                        </div>
                                    </div>
                                )
                            })}

                            {sessionsList.length === 0 && (
                                <p className={profileStyles.sessionsEmpty}>{t('noSessions')}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>

    )
}