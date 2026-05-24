export default function AuthLayout({
                                       children,
                                   }: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <div className="flex justify-center h-[100vh] w-full items-center bg-[#F6F7F9]">
            {children}
        </div>
    );
}
