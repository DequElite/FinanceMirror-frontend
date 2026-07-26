import axios, { AxiosInstance } from "axios";
import {
    ApolloClient,
    HttpLink,
    InMemoryCache,
    Observable,
    from
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";
import { onError } from "@apollo/client/link/error";
import { ReturnAccessToken, SetAccessToken } from "@/utils/accessToken.util";
import { GraphQLError } from "graphql";

export const BaseServerURL = process.env.NEXT_PUBLIC_SERVER_URL;

export const serverClient: AxiosInstance = axios.create({
    baseURL: BaseServerURL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

serverClient.interceptors.request.use((config) => {
    const token = ReturnAccessToken();
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

let isRefreshing = false;
let queue: Array<(token: string) => void> = [];

const processQueue = (token: string) => {
    queue.forEach((resolve) => resolve(token));
    queue = [];
};

serverClient.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;
        if (error.response?.status === 401 && !originalRequest._retry) {
            if (isRefreshing) {
                return new Promise((resolve) => {
                    queue.push((token: string) => {
                        originalRequest.headers.Authorization = `Bearer ${token}`;
                        resolve(serverClient(originalRequest));
                    });
                });
            }
            originalRequest._retry = true;
            isRefreshing = true;
            try {
                const { data } = await serverClient.post("/auth/refresh-token");
                const newToken = data.accessToken;
                SetAccessToken(newToken);
                processQueue(newToken);
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return serverClient(originalRequest);
            } catch (refreshError) {
                queue = [];
                console.error("REFRESH EERR: ", refreshError);
                window.location.href = "/login";
                return Promise.reject(refreshError);
            } finally {
                isRefreshing = false;
            }
        }
        return Promise.reject(error);
    }
);

const authLink = setContext((_, { headers }) => {
    const token = ReturnAccessToken();
    return {
        headers: {
            ...headers,
            authorization: token ? `Bearer ${token}` : "",
        },
    };
});

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }: any) => {
    console.log("APOLLO ERROR:", { graphQLErrors, networkError });
    const isUnauthorized =
        (networkError && "statusCode" in networkError && (networkError as any).statusCode === 401) ||
        graphQLErrors?.some((e: GraphQLError) =>
            e.extensions?.code === "UNAUTHORIZED" || e.message === "Unauthorized"
        );

    if (isUnauthorized) {
        return new Observable((observer) => {
            serverClient.post("/auth/refresh-token")
                .then(({ data }) => {
                    SetAccessToken(data.accessToken);
                    operation.setContext(({ headers = {} }) => ({
                        headers: {
                            ...headers,
                            authorization: `Bearer ${data.accessToken}`,
                        },
                    }));
                    forward(operation).subscribe({
                        next: observer.next.bind(observer),
                        error: observer.error.bind(observer),
                        complete: observer.complete.bind(observer),
                    });
                })
                .catch((error) => {
                    window.location.href = "/login";
                    console.error("REFRESH ERERER:", error)
                    observer.error(new Error("Refresh token expired"));
                });
        });
    }
});

const httpLink = new HttpLink({
    uri: `${BaseServerURL}/graphql`,
    credentials: "include",
    fetch: async (uri, options) => {
        const nativeFetch = globalThis.fetch;
        const response = await nativeFetch(uri as string, options as RequestInit);

        console.log("HTTP LINK: " + response.status);

        if (response.status === 401 || response.status === 403) {
            console.log("GOT 401 | 403, REFRESHING...");
            try {
                const { data } = await serverClient.post("/auth/refresh-token");
                SetAccessToken(data.accessToken);

                const newOptions: RequestInit = {
                    ...options,
                    headers: {
                        ...(options?.headers as Record<string, string>),
                        authorization: `Bearer ${data.accessToken}`,
                    },
                };
                return nativeFetch(uri as string, newOptions);
            } catch (refreshError: any) {
                window.location.href = "/login";
                return response;
            }
        }

        return response;
    },
});

export const serverGraphClient = new ApolloClient({
    link: from([errorLink, authLink, httpLink]),
    cache: new InMemoryCache(),
});

export default serverClient;