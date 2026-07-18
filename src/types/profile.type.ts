import Spending from "@/types/spending.type";
import Report from "@/types/report.type";
import Replenishment from "@/types/replenishment.type";
import Subscription from "@/types/Subscription.type";

export default interface Profile {
    id: string;

    email: string;

    balance: number;
    monthSalary: number;
    currency: string;

    subscription?: Subscription;

    spendings?: Spending[];

    reports?: Report[];

    replenishment?: Replenishment[];
}