import {ErrorCode} from "@/types/response/ErrorCode.enum";

export default interface ApiResponse<T> {
    timestamp: string;
    status: number;
    error: ErrorCode | null;
    success: boolean;
    message: string;
    data: T | null;
}