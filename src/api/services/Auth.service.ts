import {
    ForgotPasswordSchema,
    ForgotPasswordSchemaType,
    LogInSchema,
    LogInSchemaType, ResetPasswordSchema, ResetPasswordSchemaType,
    SignUpSchema,
    SignUpSchemaType, VerifyUserSchema,
    VerifyUserSchemaType
} from "@/api/schemas/auth.schema";
import {validateSchemas} from "@/utils/validateShemas.util";
import {handleResponse} from "@/utils/handleResponse.util";
import {
    RefreshTokenResponse,
    VerifyResponse
} from "@/types/response/Responses.type";
import serverClient from "@/api/clients/server.client";

export default class AuthService {

    public async resetPassword(body: ResetPasswordSchemaType) {
        validateSchemas(ResetPasswordSchema, body);

        return await handleResponse<void>(
            serverClient.post("/auth/password-recovery/reset-password", body),
        );
    }

    public async forgotPassword(body: ForgotPasswordSchemaType) {
        validateSchemas(ForgotPasswordSchema, body);

        return await handleResponse<void>(
            serverClient.post("/auth/password-recovery/forgot-password", body),
        );
    }

    public async verifyUser(body: VerifyUserSchemaType) {
        validateSchemas(VerifyUserSchema, body);

        return await handleResponse<VerifyResponse>(
            serverClient.post("/auth/verify", body)
        );
    }

    public async signUp(body: SignUpSchemaType) {
        validateSchemas(SignUpSchema, body);

        return await handleResponse<void>(
            serverClient.post("/auth/sign-up", body)
        );
    }

    public async logIn(body: LogInSchemaType) {
        validateSchemas(LogInSchema, body);

        return  await handleResponse<void>(
            serverClient.post("/auth/log-in", body)
        );
    }

    public async refreshToken() {
        return await handleResponse<RefreshTokenResponse>(
            serverClient.post("/auth/refresh-token")
        );
    }
 }

 export const authService = new AuthService();