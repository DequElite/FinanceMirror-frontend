export default interface Replenishment {
    id: string;
    amount: number;
    type: ReplenishmentType;
    date: Date;
    description: string;
}

export enum ReplenishmentType {
    SALARY, // Зарплата
    ADVANCE, // Аванс
    BONUS, // Премия
    FREELANCE, // Фриланс / подработка
    GIFT, // Подарок
    REFUND, // Возврат денег
    SALE, // Продажа вещей
    INVESTMENT, // Доход от инвестиций
    SCHOLARSHIP, // Стипендия
    OTHER // Другое
}

export const REPLENISHMENT_TYPE_LABELS: Record<ReplenishmentType, string> = {
    [ReplenishmentType.SALARY]: "Salary",
    [ReplenishmentType.ADVANCE]: "Advance",
    [ReplenishmentType.BONUS]: "Bonus",
    [ReplenishmentType.FREELANCE]: "Freelance",
    [ReplenishmentType.GIFT]: "Gift",
    [ReplenishmentType.REFUND]: "Refund",
    [ReplenishmentType.SALE]: "Sale",
    [ReplenishmentType.INVESTMENT]: "Investment",
    [ReplenishmentType.SCHOLARSHIP]: "Scholarship",
    [ReplenishmentType.OTHER]: "Other",
}