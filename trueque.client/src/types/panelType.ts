export interface Budget {
	companyId: string
	period: number
	assigned: number
	redeemed: number
	committed: number
	available: number
}

export interface PriceReview {
	productId: string
	decision: 'approved' | 'adjusted' | 'rejected'
	finalPrice: number | null
	note: string | null
	createdAt: string
}

export interface Company {
	id: string
	code: string
	name: string
}

export interface ProductStat {
	productId: string
	trades: number
	trades30d: number
	yemas: number
	used: number
	pending: number
	expired: number
	lastTradeAt: string | null
	canAfford: number
}

export interface CompanyStats {
	products: ProductStat[]
	months: { month: string; trades: number; yemas: number }[]
	coupons: {
		pending: number
		pendingCost: number
		expiringSoon: number
		used: number
		expired: number
	}
	buyers: { total: number; byArea: { area: string; people: number }[] }
	yemas: YemasBlock
	yemasByCompany: { companyId: string; yemas: YemasBlock }[]
}

export interface YemasBlock {
	totalPeople: number
	holders: number
	outstanding: number
	earned: number
	spent: number
	expiring60d: number
	average: number
	byArea: { area: string; people: number; holders: number; yemas: number }[]
	byCompany: { companyId: string; people: number; yemas: number }[]
	buckets: { label: string; people: number }[]
}
