import Report from "@/types/report.type";

export default interface Dashboard {
    latest_report: Report;
    left_until_payday: number;
}