import { coinWord } from './coin'

export const cacaos = (n: number) =>
	`${n.toLocaleString('es-MX')} ${coinWord(n)}`

export const formatMoney = (n: number) =>
	n.toLocaleString('es-MX', {
		style: 'currency',
		currency: 'MXN',
		maximumFractionDigits: n % 1 ? 2 : 0,
	})
