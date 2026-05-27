'use client'

import { redirect } from "next/navigation";
import {ReturnAccessToken} from "@/utils/accessToken.util";

export default function Home() {
  const token = ReturnAccessToken();

  if (token) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }
}