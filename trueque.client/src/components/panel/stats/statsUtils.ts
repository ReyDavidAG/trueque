import type { Product } from '@/types/productType'

export const fmt = (n: number) => n.toLocaleString('es-MX')

export const pct = (part: number, total: number) =>
	total ? Math.round((part / total) * 100) : 0

export const MONTH_NAMES = [
	'ene',
	'feb',
	'mar',
	'abr',
	'may',
	'jun',
	'jul',
	'ago',
	'sep',
	'oct',
	'nov',
	'dic',
]

export const monthLabel = (month: string) =>
	MONTH_NAMES[Number(month.slice(5, 7)) - 1] ?? month

export const isLowStock = (p: Pick<Product, 'stock' | 'stockLeft'>) =>
	p.stock !== null &&
	p.stockLeft !== null &&
	(p.stockLeft <= 3 || p.stockLeft <= p.stock * 0.2)
