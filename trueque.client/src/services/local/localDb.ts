import type { StoreConfig } from '@/types/configType'
import type { NotificationItem } from '@/types/configType'
import type { Grant, GrantEvent, GrantRecipient } from '@/types/grantType'
import type { PriceReview } from '@/types/panelType'
import type {
	CategoryInfo,
	ExchangeLocation,
	Product,
	ProductImage,
} from '@/types/productType'
import type { Person } from '@/types/sessionType'
import type { CouponCard, CouponState, OrderStatus } from '@/types/tradeType'
import type { EarningRule, MovementKind } from '@/types/walletType'

import {
	LOCAL_BUDGETS,
	LOCAL_CATEGORIES,
	LOCAL_LOCATIONS,
	LOCAL_PRODUCTS,
	LOCAL_RULES,
} from './localSeed'

export interface LocalPerson extends Person {
	managedCompanyIds: string[]
	isHr: boolean
	canApproveGrants: boolean
	exampleCoupon?: boolean
}

export interface LocalLedgerRow {
	id: number
	personId: string
	kind: MovementKind
	amount: number
	ruleCode: string | null
	sourceRef: string
	note: string | null
	createdAt: string
	expiresOn: string | null
	remaining: number
}

export interface LocalAllocation {
	spendId: number
	lotId: number
	amount: number
}

export interface LocalOrder {
	folio: number
	personId: string
	productId: string
	companyId: string
	price: number
	cost: number
	status: OrderStatus
	createdAt: string
	spendId: number
	code: string
	codeType: CouponCard['codeType']
	state: CouponState
	validUntil: string
	swapsBudget: number
	swapsUsed: number
}

export interface LocalGrant extends Grant {
	recipients: GrantRecipient[]
	events: GrantEvent[]
	list: { employeeNumber: string; amount: number; note: string }[]
}

export interface LocalState {
	version: number
	people: LocalPerson[]
	products: Product[]
	images: Record<string, ProductImage[]>
	locations: ExchangeLocation[]
	categories: CategoryInfo[]
	rules: EarningRule[]
	config: StoreConfig
	budgets: { companyId: string; period: number; assigned: number }[]
	reviews: PriceReview[]
	ledger: LocalLedgerRow[]
	allocations: LocalAllocation[]
	orders: LocalOrder[]
	notifications: (NotificationItem & { personId: string })[]
	grants: LocalGrant[]
	grantFunds: { period: number; amount: number }[]
	counters: {
		ledger: number
		order: number
		product: number
		notification: number
		grant: number
		grantEvent: number
	}
	sessionPersonId: string | null
	demo?: { coupons?: boolean; people?: boolean; brands?: number }
}

const STORAGE_KEY = 'trueque.local'
const VERSION = 2

function seed(): LocalState {
	const period = new Date().getFullYear()
	return {
		version: VERSION,
		people: [],
		products: structuredClone(LOCAL_PRODUCTS),
		images: {},
		locations: structuredClone(LOCAL_LOCATIONS),
		categories: structuredClone(LOCAL_CATEGORIES),
		rules: structuredClone(LOCAL_RULES),
		config: {
			cacaoValue: 5,
			lotMonths: 12,
			refundOnExpiry: false,
			grantMaxPerPerson: 100,
			grantMaxPerYear: 300,
			grantMaxList: 50,
			grantMaxDaysAhead: 60,
		},
		budgets: LOCAL_BUDGETS.map(b => ({ ...b, period })),
		reviews: [],
		ledger: [],
		allocations: [],
		orders: [],
		notifications: [],
		grants: [],
		grantFunds: [{ period, amount: 60000 }],
		counters: {
			ledger: 0,
			order: 1000,
			product: LOCAL_PRODUCTS.length,
			notification: 0,
			grant: 0,
			grantEvent: 0,
		},
		sessionPersonId: null,
	}
}

let cache: LocalState | null = null

export function db(): LocalState {
	if (cache) return cache
	try {
		const raw = localStorage.getItem(STORAGE_KEY)
		const parsed = raw ? (JSON.parse(raw) as LocalState) : null
		cache = parsed?.version === VERSION ? parsed : seed()
	} catch {
		cache = seed()
	}
	return cache
}

export function commit() {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(db()))
	} catch {
		return
	}
}

export const fail = (message: string): never => {
	throw new Error(message)
}

export const today = () => new Date().toISOString().slice(0, 10)

export const addDays = (date: Date, days: number) => {
	const d = new Date(date)
	d.setDate(d.getDate() + days)
	return d
}

export const addMonths = (date: Date, months: number) => {
	const d = new Date(date)
	d.setMonth(d.getMonth() + months)
	return d
}

export const orderFolio = (n: number) => `DSP-${String(n).padStart(4, '0')}`

export function notify(
	personId: string,
	kind: NotificationItem['kind'],
	body: string,
	link: string | null
) {
	const state = db()
	state.counters.notification += 1
	state.notifications.unshift({
		id: state.counters.notification,
		personId,
		kind,
		body,
		link,
		read: false,
		createdAt: new Date().toISOString(),
	})
}

export function currentPerson() {
	const state = db()
	return state.people.find(p => p.id === state.sessionPersonId) ?? null
}

export const requirePerson = () => currentPerson() ?? fail('Sin sesión')

export const liveLots = (personId: string) =>
	db()
		.ledger.filter(
			l =>
				l.personId === personId &&
				l.kind === 'earn' &&
				l.remaining > 0 &&
				(l.expiresOn ?? '') > today()
		)
		.sort(
			(a, b) =>
				(a.expiresOn ?? '').localeCompare(b.expiresOn ?? '') || a.id - b.id
		)

export function usedUnits(productId: string) {
	return db().orders.filter(
		o =>
			o.productId === productId &&
			o.status !== 'cancelled' &&
			o.status !== 'refunded'
	).length
}

export function budgetUsage(companyId: string, period: number) {
	const state = db()
	const productIds = new Set(
		state.products.filter(p => p.companyId === companyId).map(p => p.id)
	)
	const orders = state.orders.filter(
		o =>
			productIds.has(o.productId) &&
			new Date(o.createdAt).getFullYear() === period
	)
	const sum = (status: OrderStatus) =>
		orders.filter(o => o.status === status).reduce((t, o) => t + o.cost, 0)
	const assigned =
		state.budgets.find(b => b.companyId === companyId && b.period === period)
			?.assigned ?? 0
	const redeemed = sum('used')
	const committed = sum('issued')
	return {
		companyId,
		period,
		assigned,
		redeemed,
		committed,
		available: assigned - redeemed - committed,
	}
}
