"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { profileService } from "@/api/services/profile.service";
import Profile from "@/types/profile.type";
import Button from "@/components/ui/Button";
import { useMessageBox } from "@/context/MessageBox/useMessageBox";
import {useLocale, useTranslations} from "next-intl";
import {
    Sparkles,
    Lock,
    TrendingUp,
    FileText,
    ShieldCheck,
    type LucideIcon,
} from "lucide-react";
import usePaddle from "@/context/Paddle/usePaddle";
import {queryClient} from "@/app/providers";
import {ApiException} from "@/types/response/ApiException";
import {ErrorCode} from "@/types/response/ErrorCode.enum";

const PERK_ICONS: LucideIcon[] = [
    Sparkles,
    TrendingUp,
    FileText,
];

export function SubscriptionGuard({
                                      children,
                                  }: {
    children: React.ReactNode;
}) {
    const t = useTranslations("SubscriptionGuard");
    const {addMessageBox} = useMessageBox();
    const locale = useLocale();

    const {paddle} = usePaddle();

    const {
        data: profile,
        isLoading,
    } = useQuery<Profile | undefined>({
        queryKey: ["subscription"],
        queryFn: () =>
            profileService.getProfile({
                subscription: {
                    status: true,
                },
            }),
    });

    const subscriptionStatus =
        profile?.subscription?.status ?? "EXPIRED";

    const {
        mutate: subscriptionMutate,
        isPending,
    } = useMutation({
        mutationFn: async () => {
            if (!paddle) {
                throw new Error("Paddle is not initialized");
            }
            const transactionId =
                await profileService.createPaddlePayment();

            if (!transactionId) {
                throw new Error(
                    "Paddle transaction ID is missing"
                );
            }

            console.log(
                "Paddle transaction:",
                transactionId
            );

            paddle.Checkout.open({
                transactionId,
                settings: {
                    successUrl: `${window.location.origin}/${locale}/dashboard?paddle_txn=${transactionId}`,
                    theme: "dark",
                    locale: locale === "uk" ? "ru" : "en",
                },
            });
        },

        onError: (err: Error) => {
            if (err instanceof ApiException) {
                switch (err.error) {
                    case ErrorCode.SUBSCRIPTION_ALREADY_ACTIVE:
                        addMessageBox({
                            type: "error",
                            desc: "You already have an active subscription",
                        });
                        break;

                    case ErrorCode.PADDLE_PAYMENT_CREATION_FAILED:
                    case ErrorCode.PADDLE_INVALID_RESPONSE:
                        addMessageBox({
                            type: "error",
                            desc: "Payment service is temporarily unavailable",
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
        }
    });

    const perks = t.raw("perks") as string[];

    return (
        <>
            {children}

            {subscriptionStatus === "EXPIRED" &&
                !isLoading && (
                    <>
                        {/* Overlay */}
                        <div
                            className="
                                fixed inset-0 z-40
                                bg-[#0a0918]/70
                                backdrop-blur-[3px]
                            "
                        />

                        <div
                            className="
                                fixed z-50
                                top-1/2 left-1/2
                                -translate-x-1/2
                                -translate-y-1/2
                                w-[92vw] max-w-[440px]
                                rounded-3xl
                                overflow-hidden
                                shadow-[0_30px_70px_-20px_rgba(28,26,56,0.55)]
                            "
                        >
                            <div
                                className="
                                    relative
                                    bg-[linear-gradient(150deg,#1c1a38_0%,#232052_100%)]
                                    px-8 pt-9 pb-8
                                    flex flex-col
                                    items-center
                                    text-center
                                "
                            >
                                <div
                                    className="
                                        pointer-events-none
                                        absolute inset-0
                                        bg-[radial-gradient(circle_at_20%_0%,rgba(106,92,240,0.35),transparent_55%)]
                                    "
                                />

                                <span
                                    className="
                                        relative z-10
                                        w-12 h-12
                                        rounded-2xl
                                        bg-white/10
                                        border border-white/15
                                        flex items-center
                                        justify-center
                                        mb-5
                                        text-[#a99bff]
                                    "
                                >
                                    <Lock size={20}/>
                                </span>

                                <h2
                                    className="
                                        relative z-10
                                        text-white
                                        text-[1.3rem]
                                        font-bold
                                        leading-snug
                                    "
                                >
                                    {t("title")}
                                </h2>

                                <p
                                    className="
                                        relative z-10
                                        text-white/60
                                        text-sm
                                        mt-2
                                        max-w-[320px]
                                    "
                                >
                                    {t("subtitle")}
                                </p>

                                <ul
                                    className="
                                        relative z-10
                                        w-full
                                        flex flex-col
                                        gap-2.5
                                        mt-6
                                        text-left
                                    "
                                >
                                    {perks.map(
                                        (text, i) => {
                                            const Icon =
                                                PERK_ICONS[
                                                    i
                                                    ] ??
                                                Sparkles;

                                            return (
                                                <li
                                                    key={text}
                                                    className="
                                                        flex
                                                        items-center
                                                        gap-3
                                                        bg-white/5
                                                        border
                                                        border-white/10
                                                        rounded-xl
                                                        px-3.5
                                                        py-2.5
                                                    "
                                                >
                                                    <span
                                                        className="
                                                            w-7 h-7
                                                            rounded-lg
                                                            bg-[#6a5cf0]/20
                                                            text-[#a99bff]
                                                            flex
                                                            items-center
                                                            justify-center
                                                            shrink-0
                                                        "
                                                    >
                                                        <Icon
                                                            size={
                                                                14
                                                            }
                                                        />
                                                    </span>

                                                    <span
                                                        className="
                                                            text-white/80
                                                            text-[13px]
                                                            leading-snug
                                                        "
                                                    >
                                                        {
                                                            text
                                                        }
                                                    </span>
                                                </li>
                                            );
                                        }
                                    )}
                                </ul>
                            </div>

                            <div
                                className="
                                    bg-white
                                    px-8 pt-6 pb-8
                                    flex flex-col
                                    items-center
                                    gap-4
                                "
                            >
                                <div
                                    className="
                                        flex
                                        items-baseline
                                        gap-1.5
                                    "
                                >
                                    <span
                                        className="
                                            text-[#131226]
                                            text-[1.7rem]
                                            font-bold
                                        "
                                    >
                                        {t("price")}
                                    </span>

                                    <span
                                        className="
                                            text-[#9a99ad]
                                            text-sm
                                        "
                                    >
                                        {t("period")}
                                    </span>
                                </div>

                                <div className="w-full">
                                    <Button
                                        text={
                                            isPending
                                                ? t(
                                                    "ctaLoading"
                                                )
                                                : t("cta")
                                        }
                                        onClick={() =>
                                            subscriptionMutate()
                                        }
                                        disabled={
                                            isPending ||
                                            !paddle
                                        }
                                        type="button"
                                    />
                                </div>

                                <div
                                    className="
                                        flex
                                        items-center
                                        gap-1.5
                                        text-[#9a99ad]
                                        text-[12px]
                                    "
                                >
                                    <ShieldCheck
                                        size={13}
                                        className="text-[#21c37a]"
                                    />

                                    {t("trust")}
                                </div>
                            </div>
                        </div>
                    </>
                )}
        </>
    );
}