import axios, {
    AxiosInstance,
    AxiosRequestConfig,
    InternalAxiosRequestConfig
} from "axios";

import {
    ApolloClient,
    HttpLink,
    InMemoryCache,
    from
} from "@apollo/client";

import { setContext } from "@apollo/client/link/context";

import {
    ReturnAccessToken,
    SetAccessToken
} from "@/utils/accessToken.util";

import { RefreshTokenResponse } from "@/types/response/Responses.type";
import ApiResponse from "@/types/response/ApiResponse.type";

export const BaseServerURL = process.env.NEXT_PUBLIC_SERVER_URL;

export const serverClient: AxiosInstance = axios.create({
    baseURL: BaseServerURL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true,
});

/*
|--------------------------------------------------------------------------
| ACCESS TOKEN
|--------------------------------------------------------------------------
*/

serverClient.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        const token = ReturnAccessToken();

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    }
);

/*
|--------------------------------------------------------------------------
| REFRESH TOKEN
|--------------------------------------------------------------------------
*/

let isRefreshing = false;

let queue: Array<(token: string) => void> = [];

const processQueue = (token: string) => {
    queue.forEach((resolve) => resolve(token));
    queue = [];
};

const refreshAccessToken = async (): Promise<string> => {
    const response = await serverClient.post<
        ApiResponse<RefreshTokenResponse>
    >("/auth/session/refresh-token");

    const newToken = response.data.data?.accessToken;

    if (!newToken) {
        throw new Error("Access token is missing");
    }

    SetAccessToken(newToken);

    return newToken;
};

/*
|--------------------------------------------------------------------------
| AXIOS RESPONSE INTERCEPTOR
|--------------------------------------------------------------------------
*/

serverClient.interceptors.response.use(
    (response) => response,

    async (error) => {

        const originalRequest =
            error.config as AxiosRequestConfig & {
                _retry?: boolean;
            };

        const status = error.response?.status;

        const isRefreshRequest =
            originalRequest?.url === "/auth/session/refresh-token";

        if (
            status !== 401 ||
            originalRequest?._retry ||
            isRefreshRequest
        ) {
            return Promise.reject(error);
        }

        if (isRefreshing) {
            return new Promise((resolve) => {

                queue.push((token: string) => {

                    if (!originalRequest.headers) {
                        originalRequest.headers = {};
                    }

                    originalRequest.headers.Authorization =
                        `Bearer ${token}`;

                    resolve(serverClient(originalRequest));
                });

            });
        }

        originalRequest._retry = true;
        isRefreshing = true;

        try {

            const newToken = await refreshAccessToken();

            processQueue(newToken);

            if (!originalRequest.headers) {
                originalRequest.headers = {};
            }

            originalRequest.headers.Authorization =
                `Bearer ${newToken}`;

            return serverClient(originalRequest);

        } catch (refreshError) {

            queue = [];

            console.error(
                "REFRESH ERROR:",
                refreshError
            );

            SetAccessToken("");

            window.location.href = "/login";

            return Promise.reject(refreshError);

        } finally {

            isRefreshing = false;
        }
    }
);

/*
|--------------------------------------------------------------------------
| APOLLO AUTH LINK
|--------------------------------------------------------------------------
*/

const authLink = setContext((_, { headers }) => {

    const token = ReturnAccessToken();

    return {
        headers: {
            ...headers,
            authorization: token
                ? `Bearer ${token}`
                : "",
        },
    };
});

/*
|--------------------------------------------------------------------------
| APOLLO HTTP LINK
|--------------------------------------------------------------------------
*/

const httpLink = new HttpLink({
    uri: `${BaseServerURL}/graphql`,
    credentials: "include",

    fetch: async (
        uri,
        options
    ) => {

        const nativeFetch = globalThis.fetch;

        const response = await nativeFetch(
            uri as string,
            options as RequestInit
        );

        if (response.status !== 401) {
            return response;
        }

        try {

            const newToken = await refreshAccessToken();

            const newOptions: RequestInit = {
                ...options,

                headers: {
                    ...(options?.headers as Record<string, string>),

                    authorization:
                        `Bearer ${newToken}`,
                },
            };

            return nativeFetch(
                uri as string,
                newOptions
            );

        } catch (refreshError) {

            console.error(
                "GRAPHQL REFRESH ERROR:",
                refreshError
            );

            SetAccessToken("");

            window.location.href = "/login";

            return response;
        }
    },
});

/*
|--------------------------------------------------------------------------
| APOLLO CLIENT
|--------------------------------------------------------------------------
*/

export const serverGraphClient = new ApolloClient({
    link: from([
        authLink,
        httpLink
    ]),

    cache: new InMemoryCache(),
});

export default serverClient;