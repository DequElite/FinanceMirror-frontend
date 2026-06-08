"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {ApolloProvider} from "@apollo/client/react";
import {serverGraphClient} from "@/api/clients/server.client";
import {ReactQueryDevtools} from "@tanstack/react-query-devtools";

export const queryClient = new QueryClient();

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <ApolloProvider client={serverGraphClient}>
                <QueryClientProvider client={queryClient}>
                        {children}
                    <ReactQueryDevtools initialIsOpen={false} />
                </QueryClientProvider>
        </ApolloProvider>
    );
}