import Spending from "@/types/spending.type";
import Report from "@/types/report.type";

export default interface Profile {
    id: string;

    balance: number;
    monthSalary: number;
    currency: string;

    spendings?: Spending[];

    reports?: Report[];
}