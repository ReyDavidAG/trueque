import { BRAND_BUDGETS, BRAND_LOCATIONS, BRAND_PRODUCTS } from './localBrands'
import { commit, db } from './localDb'
import { LOCAL_COMPANIES, LOCAL_RULES, toLocalProduct } from './localSeed'

const DEMO_FIRST = 20001
const DEMO_COUNT = 60
const BRANDS_VERSION = 4

export function upgradeBrands() {
	const state = db()
	if (state.demo?.brands === BRANDS_VERSION) return
	state.demo = { ...state.demo, brands: BRANDS_VERSION }
	const art = new Map(BRAND_PRODUCTS.map(p => [p.id, p.art]))
	for (const p of state.products) p.art = art.get(p.id) ?? p.art
	const rules = new Map(LOCAL_RULES.map(r => [r.code, r]))
	for (const r of state.rules) {
		const seed = rules.get(r.code)
		if (seed) {
			r.label = seed.label
			r.note = seed.note
		}
	}
	const byId = new Map(LOCAL_COMPANIES.map(c => [c.id, c]))
	const moved = new Map<string, string>()

	for (const p of state.people) {
		const n = Number(p.employeeNumber)
		if (n >= DEMO_FIRST && n < DEMO_FIRST + DEMO_COUNT) {
			const next = LOCAL_COMPANIES[(n - DEMO_FIRST) % LOCAL_COMPANIES.length]
			if (next.id !== p.companyId) moved.set(p.id, next.id)
			p.companyId = next.id
		}
		const company = byId.get(p.companyId)
		if (company) {
			p.companyCode = company.code
			p.companyName = company.name
		}
	}
	for (const o of state.orders) {
		const to = moved.get(o.personId)
		if (to) o.companyId = to
	}

	for (const l of BRAND_LOCATIONS) {
		const saved = state.locations.find(s => s.id === l.id)
		if (saved) saved.name = l.name
		else state.locations.push(structuredClone(l))
	}

	const products = new Set(state.products.map(p => p.id))
	for (const p of BRAND_PRODUCTS)
		if (!products.has(p.id)) {
			state.products.push(toLocalProduct(p, state.counters.product))
			state.counters.product += 1
		}

	const period = new Date().getFullYear()
	const budgets = new Set(
		state.budgets.filter(b => b.period === period).map(b => b.companyId)
	)
	for (const b of BRAND_BUDGETS)
		if (!budgets.has(b.companyId)) state.budgets.push({ ...b, period })

	commit()
}
