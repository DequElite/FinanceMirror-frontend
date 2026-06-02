export interface ProfileQueryInterface {

    id?: boolean;

    email?: boolean;

    balance?: boolean;
    month_salary?: boolean;
    currency?: boolean;

    spendings?: {

        id?: boolean;

        date?: boolean;

        price?: boolean;

        category?: boolean;

        description?: boolean;
    };

    reports?: {

        id?: boolean;

        weekly_spending?: boolean;

        expensive_category?: boolean;

        remains?: boolean;

        expenditure_rate?: boolean;

        leak_problem?: boolean;

        advice?: boolean;
    };
}