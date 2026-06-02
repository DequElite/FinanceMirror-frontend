export interface DashboardQueryInterface {

    left_until_payday?: boolean;

    latest_report?: {

        id?: boolean;

        weekly_spending?: boolean;

        expensive_category?: boolean;

        spent_percent_of_salary?: boolean;
        average_daily_spending?: boolean;
        daily_limit?: boolean;

        report_balance?: boolean;

        expenditure_rate?: boolean;

        leak_problem?: boolean;

        advice?: boolean;
    };
}