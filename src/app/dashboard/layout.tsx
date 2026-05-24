import type { Metadata } from "next"
import Sidebar from "@/components/layout/Sidebar"

export const metadata: Metadata = {
    title: "FinanceMirror",
}

export default function DashboardLayout({
                                            children,
                                        }: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <html lang="en">
        <body>
        <div className="w-full min-h-screen flex flex-col md:flex-row">
            <Sidebar />
            <main className="
                    flex-1
                    w-full md:w-[85%]
                    min-h-screen md:h-screen
                    overflow-y-auto
                ">
                {children}
            </main>
        </div>
        </body>
        </html>
    )
}