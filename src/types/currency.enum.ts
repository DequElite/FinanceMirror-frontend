enum CurrencyEnum {
    USD = "USD",
    EUR = "EUR",
    GBP = "GBP",
    UAH = "UAH",
    PLN = "PLN",
    CZK = "CZK",
    CHF = "CHF",
    JPY = "JPY",
    CNY = "CNY",
    CAD = "CAD",
    AUD = "AUD"
}

export const CURRENCY_OPTIONS = [
    { value: CurrencyEnum.USD, label: "US Dollar"          },
    { value: CurrencyEnum.EUR, label: "Euro"               },
    { value: CurrencyEnum.GBP, label: "British Pound"      },
    { value: CurrencyEnum.UAH, label: "Ukrainian Hryvnia"  },
    { value: CurrencyEnum.PLN, label: "Polish Zloty"       },
    { value: CurrencyEnum.CZK, label: "Czech Koruna"       },
    { value: CurrencyEnum.CHF, label: "Swiss Franc"        },
    { value: CurrencyEnum.JPY, label: "Japanese Yen"       },
    { value: CurrencyEnum.CNY, label: "Chinese Yuan"       },
    { value: CurrencyEnum.CAD, label: "Canadian Dollar"    },
    { value: CurrencyEnum.AUD, label: "Australian Dollar"  },
]

export default CurrencyEnum;