import type { CompanyStats, ProductStat, YemasBlock } from '@/types/panelType'

import {
	addDays,
	db,
	liveLots,
	type LocalOrder,
	type LocalPerson,
	today,
} from './localDb'
import { LOCAL_COMPANIES } from './localSeed'

const BUCKETS: [string, number, number][] = [
	['Sin yemas', 0, 0],
	['1 a 99', 1, 99],
	['100 a 249', 100, 249],
	['250 a 499', 250, 499],
	['500 o más', 500, Infinity],
]

const live = (o: LocalOrder) =>
	o.status !== 'cancelled' && o.status !== 'refunded'

const isExpired = (o: LocalOrder) =>
	o.state === 'expired' ||
	o.status === 'expired' ||
	(o.state === 'valid' && new Date(o.validUntil) < new Date())

const isPending = (o: LocalOrder) =>
	o.status === 'issued' && o.state === 'valid' && !isExpired(o)

function count<K>(map: Map<K, number>, key: K, by = 1) {
	map.set(key, (map.get(key) ?? 0) + by)
}

export function localCompanyStats(companyId: string): CompanyStats {
	const state = db()
	const now = new Date()
	const soon = addDays(now, 7)
	const monthAgo = addDays(now, -30)
	const people = new Map(state.people.map(p => [p.id, p]))
	const balances = new Map(
		state.people.map(p => [
			p.id,
			liveLots(p.id).reduce((t, l) => t + l.remaining, 0),
		])
	)
	const own = state.products.filter(p => p.companyId === companyId)
	const ownIds = new Set(own.map(p => p.id))
	const orders = state.orders.filter(o => ownIds.has(o.productId) && live(o))

	const products: ProductStat[] = own.map(p => {
		const mine = orders.filter(o => o.productId === p.id)
		return {
			productId: p.id,
			trades: mine.length,
			trades30d: mine.filter(o => new Date(o.createdAt) >= monthAgo).length,
			yemas: mine.reduce((t, o) => t + o.price, 0),
			used: mine.filter(o => o.status === 'used').length,
			pending: mine.filter(isPending).length,
			expired: mine.filter(o => o.status !== 'used' && isExpired(o)).length,
			lastTradeAt:
				mine.map(o => o.createdAt).sort((a, b) => b.localeCompare(a))[0] ??
				null,
			canAfford: [...balances.values()].filter(b => b >= p.price).length,
		}
	})

	const start = new Date(now.getFullYear(), now.getMonth() - 5, 1)
	const months = Array.from({ length: 6 }, (_, i) => {
		const d = new Date(start.getFullYear(), start.getMonth() + i, 1)
		const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
		const inMonth = orders.filter(o => o.createdAt.startsWith(key))
		return {
			month: `${key}-01`,
			trades: inMonth.length,
			yemas: inMonth.reduce((t, o) => t + o.price, 0),
		}
	})

	const pending = orders.filter(isPending)
	const buyerIds = new Set(orders.map(o => o.personId))
	const buyerAreas = new Map<string, number>()
	for (const id of buyerIds)
		count(buyerAreas, people.get(id)?.areaName ?? 'Sin área')

	return {
		products,
		months,
		coupons: {
			pending: pending.length,
			pendingCost: pending.reduce((t, o) => t + o.cost, 0),
			expiringSoon: pending.filter(o => new Date(o.validUntil) <= soon).length,
			used: orders.filter(o => o.status === 'used').length,
			expired: orders.filter(o => o.status !== 'used' && isExpired(o)).length,
		},
		buyers: {
			total: buyerIds.size,
			byArea: [...buyerAreas]
				.map(([area, n]) => ({ area, people: n }))
				.sort((a, b) => b.people - a.people),
		},
		yemas: yemasFor(state.people, balances),
		yemasByCompany: LOCAL_COMPANIES.map(c => ({
			companyId: c.id,
			yemas: yemasFor(
				state.people.filter(p => p.companyId === c.id),
				balances
			),
		})),
	}
}

function yemasFor(
	people: LocalPerson[],
	balances: Map<string, number>
): YemasBlock {
	const state = db()
	const day = today()
	const in60 = addDays(new Date(), 60).toISOString().slice(0, 10)
	const ids = new Set(people.map(p => p.id))
	const rows = state.ledger.filter(l => ids.has(l.personId))
	const earnRows = rows.filter(l => l.kind === 'earn')
	const values = people.map(p => balances.get(p.id) ?? 0)
	const outstanding = values.reduce((t, b) => t + b, 0)
	const holders = values.filter(b => b > 0).length

	const areas = new Map<
		string,
		{ people: number; holders: number; yemas: number }
	>()
	const companies = new Map<string, { people: number; yemas: number }>()
	for (const p of people) {
		const b = balances.get(p.id) ?? 0
		const a = areas.get(p.areaName) ?? { people: 0, holders: 0, yemas: 0 }
		a.people += 1
		a.holders += b > 0 ? 1 : 0
		a.yemas += b
		areas.set(p.areaName, a)
		const c = companies.get(p.companyId) ?? { people: 0, yemas: 0 }
		c.people += 1
		c.yemas += b
		companies.set(p.companyId, c)
	}

	return {
		totalPeople: people.length,
		holders,
		outstanding,
		earned: earnRows.reduce((t, l) => t + l.amount, 0),
		spent: -rows
			.filter(l => l.kind === 'spend')
			.reduce((t, l) => t + l.amount, 0),
		expiring60d: earnRows
			.filter(
				l =>
					l.remaining > 0 &&
					(l.expiresOn ?? '') > day &&
					(l.expiresOn ?? '') <= in60
			)
			.reduce((t, l) => t + l.remaining, 0),
		average: holders ? Math.round(outstanding / holders) : 0,
		byArea: [...areas]
			.map(([area, v]) => ({ area, ...v }))
			.sort((a, b) => b.yemas - a.yemas),
		byCompany: [...companies]
			.map(([id, v]) => ({ companyId: id, ...v }))
			.sort((a, b) => b.yemas - a.yemas),
		buckets: BUCKETS.map(([label, min, max]) => ({
			label,
			people: values.filter(b => b >= min && b <= max).length,
		})),
	}
}
