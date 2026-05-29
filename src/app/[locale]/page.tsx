// src/app/page.tsx
'use client'
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ReturnAccessToken } from "@/utils/accessToken.util";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const token = ReturnAccessToken();
    if (token) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, []);

  return null;
}