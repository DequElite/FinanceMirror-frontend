"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {ApolloProvider} from "@apollo/client/react";
import {serverGraphClient} from "@/api/clients/server.client";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools";
import {MessageBoxProvider} from "@/context/MessageBox/MessageBox.provider";
import MessageBox from "@/components/layout/MessageBox/MessageBox";

export const queryClient = new QueryClient();

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ApolloProvider client={serverGraphClient}>
                <QueryClientProvider client={queryClient}>
                    <MessageBoxProvider>
                        <MessageBox />
                        {children}
                        <ReactQueryDevtools />
                    </MessageBoxProvider>
                </QueryClientProvider>
        </ApolloProvider>
    );
}