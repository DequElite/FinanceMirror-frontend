"use client";
import { initializePaddle, Paddle, CheckoutEventNames } from "@paddle/paddle-js";
import { useEffect, useState, useCallback } from "react";
import { queryClient } from "@/app/providers";
import Profile from "@/types/profile.type";

export default function usePaddle() {
    const [paddle, setPaddle] = useState<Paddle>();

    const pollSubscriptionStatus = useCallback(() => {
        let attempts = 0

        const poll = setInterval(async () => {
            attempts++

            await queryClient.refetchQueries({ queryKey: ["subscription"] })
            const profile = queryClient.getQueryData<Profile>(["subscription"])
            const status = profile?.subscription?.status

            if (status !== "EXPIRED" || attempts >= 10) {
                clearInterval(poll)
                queryClient.invalidateQueries({ refetchType: "all" })
            }
        }, 2000)
    }, [])

    useEffect(() => {
        const init = async () => {
            try {
                const instance = await initializePaddle({
                    environment:
                        process.env.NEXT_PUBLIC_PADDLE_CLIENT_MODE === "production"
                            ? "production"
                            : "sandbox",
                    token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
                    eventCallback: (event) => {
                        if (event.name === CheckoutEventNames.CHECKOUT_COMPLETED) {
                            pollSubscriptionStatus();
                        }
                    },
                });
                if (instance) {
                    setPaddle(instance);
                }
            } catch (error) {
                console.error("Failed to initialize Paddle:", error);
            }
        };
        init();
    }, [pollSubscriptionStatus]);

    return { paddle };
}