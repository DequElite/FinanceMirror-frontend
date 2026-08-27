import { AxiosError, AxiosResponse } from "axios";
import {ApiException} from "@/types/response/ApiException";
import {ErrorCode} from "@/types/response/ErrorCode.enum";
import ApiResponse from "@/types/response/ApiResponse.type";

export async function handleResponse<T>(
    promise:Promise<AxiosResponse<ApiResponse<T>>>
): Promise<T> {

    try {
        const response = await promise;

        return response.data.data as T;

    } catch (err) {

        if (err instanceof AxiosError) {

            if (err.response) {
                const response = err.response.data;

                throw new ApiException(
                    response.timestamp,
                    response.status,
                    response.error as ErrorCode | null,
                    response.message
                );
            }

            if (err.request) {
                throw new Error("No response from server");
            }
        }

        throw new Error(
            err instanceof Error
                ? err.message
                : "Unknown error"
        );
    }
}