export interface ProfileQueryInterface {
    id?: boolean;

    email?: boolean;

    balance?: boolean;
    month_salary?: boolean;
    currency?: boolean;

    subscription?: {
        id?: boolean;
        type?: boolean;
        status?: boolean;
        created_at?: boolean;
        started_at?: boolean;
        updated_at?: boolean;
        expires_at?: boolean;
    };

    replenishments?: {
        id?: boolean;
        amount?: boolean;
        type?: boolean;
        date?: boolean;
        description?: boolean;
    };

    spendings?: {
        id?: boolean;
        date?: boolean;
        price?: boolean;
        category?: boolean;
        description?: boolean;
    };

}