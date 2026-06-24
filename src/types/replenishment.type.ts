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