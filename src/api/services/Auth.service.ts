import {
    LogInSchema,
    LogInSchemaType,
    SignUpSchema,
    SignUpSchemaType, VerifyUserSchema,
    VerifyUserSchemaType
} from "@/api/schemas/auth.schema";
import {validateSchemas} from "@/utils/validateShemas.util";
import {handleResponse} from "@/utils/handleResponse.util";
import {LogInResponse as LogInResponseType, RefreshTokenResponse, SignUpResponse} from "@/types/Response.type";
import serverClient from "@/api/clients/server.client";

export default class AuthService {

    public async verifyUser(body: VerifyUserSchemaType) {
        validateSchemas(VerifyUserSchema, body);

        console.debug("VerifyUser", body);

        const { data } = await handleResponse<SignUpResponse>(
            serverClient.post("/auth/verify", body)
        );

        return data;
    }

    public async signUp(body: SignUpSchemaType) {
        validateSchemas(SignUpSchema, body);

        const { data } = await handleResponse<SignUpResponse>(
            serverClient.post("/auth/sign-up", body)
        );

        return data;
    }

    public async logIn(body: LogInSchemaType) {
        validateSchemas(LogInSchema, body);

        const { data } = await handleResponse<LogInResponseType>(
            serverClient.post("/auth/log-in", body)
        );

        return data;
    }

    public async refreshToken() {
        const { data } = await handleResponse<RefreshTokenResponse>(
            serverClient.post("/auth/refresh-token")
        );

        return data;
    }
 }

 export const authService = new AuthService();