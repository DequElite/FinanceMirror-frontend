export interface DashboardQueryInterface {

    left_until_payday?: boolean;

    latest_report?: {

        id?: boolean;

        type?: boolean;

        weekly_spending?: boolean;

        expensive_category?: boolean;

        spent_percent_of_salary?: boolean;
        average_daily_spending?: boolean;
        daily_limit?: boolean;

        report_balance?: boolean;

        finance_result?: boolean;

        expenditure_rate?: boolean;

        leak_problem?: boolean;

        advice?: boolean;

        created_at?: boolean;
    };
}