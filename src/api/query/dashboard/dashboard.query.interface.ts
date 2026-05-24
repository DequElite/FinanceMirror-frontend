export interface DashboardQueryInterface {

    left_until_payday?: boolean;

    latest_report?: {

        id?: boolean;

        weekly_spending?: boolean;

        expensive_category?: boolean;

        remains?: boolean;

        expenditure_rate?: boolean;

        leak_problem?: boolean;

        advice?: boolean;
    };
}