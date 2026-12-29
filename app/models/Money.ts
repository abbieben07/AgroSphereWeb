import currency from 'currency.js'

export interface MoneyData {
	amount: number
	symbol: string
	formatted: string
}

export default class Money extends currency {
	static parse(data: MoneyData) {
		return new Money(data.formatted)
	}
}
