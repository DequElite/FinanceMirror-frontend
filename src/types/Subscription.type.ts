export enum SubscriptionType {
    TRIAL = "TRIAL",
    PREMIUM = "PREMIUM"
}

export enum SubscriptionStatus {
    ACTIVE = "ACTIVE",
    EXPIRED = "EXPIRED",
    CANCELED = "CANCELED"
}

export default interface Subscription {
    id: string;

    type: SubscriptionType;
    status: SubscriptionStatus;

    created_at: string;
    started_at: string;
    updated_at: string;
    expires_at: string;
}