export interface DashboardQueryInterface {

    left_until_payday?: boolean;

    latest_report?: {

        id?: boolean;

        type?: boolean;

        total_spent?: boolean;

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

    reports?: {
        id?: boolean;
        type?: boolean;
        total_spent?: boolean;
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

    history_reports?: {
        id?: boolean;
        created_at?: boolean;
        updated_at?: boolean;

        period_start_date?: boolean;
        period_end_date?: boolean;

        total_spent?: boolean;
        current_balance?: boolean;
        total_replenishments?: boolean;
        average_daily_spending?: boolean;

        spent_difference?: boolean;
        spent_difference_percent?: boolean;

        replenished_difference?: boolean;
        replenished_difference_percent?: boolean;

        balance_difference?: boolean;
        balance_difference_percent?: boolean;

        average_daily_spending_difference?: boolean;
        average_daily_spending_difference_percent?: boolean;
    }
}