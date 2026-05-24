import Spending from "@/types/spending.type";
import Report from "@/types/report.type";

export default interface Profile {
    id: string;

    monthSalary: number;

    spendings?: Spending[];

    reports?: Report[];
}