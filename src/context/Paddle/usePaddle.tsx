"use client";

import { initializePaddle, Paddle } from "@paddle/paddle-js";
import { useEffect, useState } from "react";
import {queryClient} from "@/app/providers";

export default function usePaddle() {
    const [paddle, setPaddle] = useState<Paddle>();

    useEffect(() => {
        const init = async () => {
            try {
                const instance = await initializePaddle({
                    environment:
                        process.env.NEXT_PUBLIC_PADDLE_CLIENT_MODE === "production"
                            ? "production"
                            : "sandbox",
                    token: process.env.NEXT_PUBLIC_PADDLE_CLIENT_TOKEN!,
                });

                if (instance) {
                    setPaddle(instance);
                }
            } catch (error) {
                console.error("Failed to initialize Paddle:", error);
            }
        };

        init();
    }, []);

    return paddle;
}