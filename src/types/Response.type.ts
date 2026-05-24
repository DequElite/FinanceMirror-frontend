import User from "@/types/user.type";
import Dashboard from "@/types/dashboard.type";
import Profile from "@/types/profile.type";

export interface SignUpResponse {
    user: User;
    accessToken: string;
}

export interface LogInResponse {
    user: User;
    accessToken: string;
}

export interface RefreshTokenResponse {
    accessToken: string;
}

export interface CreateSpendingResponse {
    success: boolean;
}

export interface ProfileResponse {
    profile: Profile;
}

export interface DashboardResponse {
    dashboard: Dashboard;
}