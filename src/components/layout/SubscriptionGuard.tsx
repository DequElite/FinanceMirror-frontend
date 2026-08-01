'use client'

import { useMutation, useQuery } from "@tanstack/react-query"
import { profileService } from "@/api/services/profile.service"
import Profile from "@/types/profile.type"
import Button from "@/components/ui/Button"
import { AxiosError } from "axios"
import { useMessageBox } from "@/context/MessageBox/useMessageBox"

export default function SubscriptionGuard({ children }: { children: React.ReactNode }) {
    const { addMessageBox } = useMessageBox()

    const { data: subscription, isLoading } = useQuery<Profile | undefined>({
        queryKey: ["subscription"],
        queryFn: () => profileService.getProfile({
            subscription: { status: true }
        })
    })

    const subscriptionStatus = subscription?.subscription?.status ?? "TRIAL" //todo: вернуть в исход после редизайна

    const { mutate: subscriptionMutate } = useMutation({
        mutationFn: () => profileService.createPayment(),
        onSuccess: (data: any) => {
            window.location.href = data
        },
        onError: (err: AxiosError) => {
            console.error("Subscription error: ", err)
            addMessageBox({
                type: "error",
                desc: "Something went wrong. Try again",
            })
        }
    })

    console.debug("WEFAF: ", subscription)

    return (
        <>
            {children}

            {subscriptionStatus === "EXPIRED" && !isLoading  && (
                <>
                    <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]" />

                    <div
                        className="
                            fixed z-50
                            top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                            w-[90vw] max-w-[420px]
                            bg-white rounded-3xl
                            p-8 flex flex-col items-center gap-3
                            text-center
                            shadow-2xl
                        "
                    >
                        <h2 className="text-[1.2rem] font-semibold">
                            Your subscription has expired
                        </h2>
                        <p className="text-[#65758B] text-sm">
                            Your subscription has expired. Please, click below to purchase premium subscription for 30 days
                        </p>

                        <div className="w-full mt-2">
                            <Button
                                text="Purchase"
                                onClick={() => subscriptionMutate()}
                                disabled={false}
                                type="button"
                            />
                        </div>
                    </div>
                </>
            )}
        </>
    )
}