enum BalanceUpdateTypeEnum {
    SALARY = "SALARY",           // Зарплата
    ADVANCE = "ADVANCE",         // Аванс
    BONUS = "BONUS",             // Премия
    FREELANCE = "FREELANCE",     // Фриланс / подработка
    GIFT = "GIFT",               // Подарок
    REFUND = "REFUND",           // Возврат денег
    SALE = "SALE",               // Продажа вещей
    INVESTMENT = "INVESTMENT",   // Доход от инвестиций
    SCHOLARSHIP = "SCHOLARSHIP", // Стипендия
    OTHER = "OTHER"              // Другое
}

export const UPDATE_BALANCE_TYPE_OPTIONS = [
    { value: BalanceUpdateTypeEnum.SALARY,       label: "Salary" },
    { value: BalanceUpdateTypeEnum.ADVANCE,      label: "Advance" },
    { value: BalanceUpdateTypeEnum.BONUS,        label: "Bonus" },
    { value: BalanceUpdateTypeEnum.FREELANCE,    label: "Freelance / Side job" },
    { value: BalanceUpdateTypeEnum.GIFT,         label: "Gift" },
    { value: BalanceUpdateTypeEnum.REFUND,       label: "Refund" },
    { value: BalanceUpdateTypeEnum.SALE,         label: "Sale of items" },
    { value: BalanceUpdateTypeEnum.INVESTMENT,   label: "Investment income" },
    { value: BalanceUpdateTypeEnum.SCHOLARSHIP,  label: "Scholarship" },
    { value: BalanceUpdateTypeEnum.OTHER,        label: "Other" },
];

export default BalanceUpdateTypeEnum;