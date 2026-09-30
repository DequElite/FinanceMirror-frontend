import Report from "@/types/report.type";
import HistoryReport from "@/types/history-report.type";

export default interface Dashboard {
    latest_report: Report;
    reports: Report[];
    history_reports: HistoryReport[];
    left_until_payday: number;
}