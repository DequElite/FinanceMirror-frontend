import axios, { AxiosInstance } from "axios";

import {
    ApolloClient,
    HttpLink,
    InMemoryCache
} from "@apollo/client";

import { setContext } from "@apollo/client/link/context";

import { ReturnAccessToken } from "@/utils/accessToken.util";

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

const httpLink = new HttpLink({
    uri: `${BaseServerURL}/graphql`,
    credentials: "include",
});

export const serverGraphClient = new ApolloClient({
    link: authLink.concat(httpLink),
    cache: new InMemoryCache(),
});

export default serverClient;