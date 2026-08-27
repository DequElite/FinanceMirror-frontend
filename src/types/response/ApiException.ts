import {ErrorCode} from "@/types/response/ErrorCode.enum";

export class ApiException extends Error {
    constructor(
        public readonly timestamp: string,
        public readonly status: number,
        public readonly error: ErrorCode | null,
        public readonly message: string
    ) {
        super(message);
        this.name = "ApiException";
    }
}