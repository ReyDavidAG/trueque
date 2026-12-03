import { COIN_BY_ID, companyCoin } from '@/constants/coins'
import { ROUTES } from '@/constants/routes'
import type { Product } from '@/types/productType'
import type { Session } from '@/types/sessionType'
import type { CouponCard, Receipt } from '@/types/tradeType'
import type { Movement } from '@/types/walletType'
import { coinThe, coinWord } from '@/utils/coin'

import type { ConfigRepository } from '../api/configRepository'
import type { DashboardRepository } from '../api/dashboardRepository'
import type { NotificationRepository } from '../api/notificationRepository'
import type { PanelRepository } from '../api/panelRepository'
import type { ProductRepository } from '../api/productRepository'
import type { SessionRepository } from '../api/sessionRepository'
import type { TradeRepository } from '../api/tradeRepository'
import type { WalletRepository } from '../api/walletRepository'

import { LOCAL_DEMO_USERS } from './localBrands'
import { upgradeBrands } from './localBrandUpgrade'
import { localCompanyStats } from './localCompanyStats'
import {
	addDays,
	addMonths,
	budgetUsage,
	commit,
	currentPerson,
	db,
	fail,
	liveLots,
	type LocalLedgerRow,
	type LocalOrder,
	type LocalPerson,
	notify,
	orderFolio,
	requirePerson,
	today,
	usedUnits,
} from './localDb'
import { seedDemoPeople } from './localDemoPeople'
import { deliverDueGrants } from './localGrants'
import {
	LOCAL_APPROVER_NUMBER,
	LOCAL_COMPANIES,
	LOCAL_DEMO_COUPONS,
	LOCAL_HOME_COMPANY,
	LOCAL_HR_NUMBER,
	LOCAL_PROFILES,
	LOCAL_STORE_NUMBER,
	LOCAL_WELCOME_LOTS,
} from './localSeed'

const toSession = (p: LocalPerson): Session => {
	const {
		managedCompanyIds,
		isHr,
		canApproveGrants,
		exampleCoupon,
		...person
	} = p
	void exampleCoupon
	return {
		person,
		role: isHr ? 'hr' : managedCompanyIds.length ? 'company' : 'member',
		isHr,
		canApproveGrants,
		managedCompanyIds,
	}
}

export function createPerson(employeeNumber: string): LocalPerson {
	const state = db()
	const demo = LOCAL_DEMO_USERS.find(u => u.employeeNumber === employeeNumber)
	const company =
		LOCAL_COMPANIES.find(
			c => c.id === (demo?.companyId ?? LOCAL_HOME_COMPANY)
		) ?? LOCAL_COMPANIES[0]
	const profile = demo ?? LOCAL_PROFILES[employeeNumber]
	const person: LocalPerson = {
		id: `person-${employeeNumber}`,
		employeeNumber,
		fullName: profile?.fullName ?? `Colaborador ${employeeNumber}`,
		areaId: `area-${company.id}`,
		areaName: profile?.areaName ?? 'Operaciones',
		departmentName: null,
		companyId: company.id,
		companyCode: company.code,
		companyName: company.name,
		managedCompanyIds:
			employeeNumber === LOCAL_STORE_NUMBER || demo?.role === 'store'
				? [company.id]
				: [],
		isHr: employeeNumber === LOCAL_HR_NUMBER,
		canApproveGrants: employeeNumber === LOCAL_APPROVER_NUMBER,
	}
	state.people.push(person)
	const now = new Date()
	for (const lot of LOCAL_WELCOME_LOTS) {
		const created = addDays(now, -lot.daysAgo)
		state.counters.ledger += 1
		state.ledger.push({
			id: state.counters.ledger,
			personId: person.id,
			kind: 'earn',
			amount: lot.amount,
			ruleCode: lot.ruleCode,
			sourceRef: lot.sourceRef,
			note: null,
			createdAt: created.toISOString(),
			expiresOn: addMonths(created, state.config.lotMonths)
				.toISOString()
				.slice(0, 10),
			remaining: lot.amount,
		})
	}
	notify(
		person.id,
		'earn',
		`Bienvenida: te abonamos ${coinWord(2, COIN_BY_ID.get(companyCoin(company.id)))} de ejemplo para que pruebes la tienda.`,
		ROUTES.wallet
	)
	return person
}

const visibleProducts = () => {
	const me = currentPerson()
	const products = db().products.map(p => ({
		...p,
		stockLeft: p.stock === null ? null : p.stock - usedUnits(p.id),
		hasImages: (db().images[p.id] ?? []).length > 0,
		reviewNote:
			db().reviews.find(r => r.productId === p.id)?.note ?? p.reviewNote,
	}))
	if (me?.isHr) return products
	return products.filter(
		p =>
			p.status === 'live' ||
			(me?.managedCompanyIds.includes(p.companyId) ?? false)
	)
}

const couponState = (o: LocalOrder) =>
	o.state === 'valid' && new Date(o.validUntil) < new Date()
		? 'expired'
		: o.state

function toCard(o: LocalOrder): CouponCard {
	const p = db().products.find(x => x.id === o.productId)
	return {
		orderFolio: orderFolio(o.folio),
		price: o.price,
		status: o.status,
		createdAt: o.createdAt,
		productId: o.productId,
		productName: p?.name ?? 'Producto',
		art: p?.art ?? 'ticket',
		stall: p?.stall ?? 'grana',
		locationId: p?.locationId ?? null,
		code: o.code,
		codeType: o.codeType,
		state: couponState(o),
		validUntil: o.validUntil,
		swapsBudget: o.swapsBudget,
		swapsUsed: o.swapsUsed,
	}
}

const canRedeem = (me: LocalPerson | null, companyId: string) =>
	!!me && me.managedCompanyIds.includes(companyId)

const findCoupon = (code: string) =>
	db().orders.find(o => o.code === code.trim().toUpperCase())

const randomCode = () =>
	`CAC-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`

function labelOf(r: LocalLedgerRow) {
	const rule = db().rules.find(x => x.code === r.ruleCode)
	if (r.kind === 'earn' && r.ruleCode === 'grant')
		return `${r.note ?? `Regalo de ${coinWord()}`} · ${r.sourceRef}`
	if (r.kind === 'earn')
		return r.note ?? `${rule?.label ?? 'Abono'} · ${r.sourceRef}`
	if (r.kind === 'spend') return `Canje ${r.sourceRef}`
	if (r.kind === 'expire') return `Vencieron ${coinThe()} de ${r.sourceRef}`
	if (r.kind === 'refund') return `Devolución · ${r.sourceRef}`
	return r.note ?? 'Ajuste'
}

function issueOrder(me: LocalPerson, product: Product, code = randomCode()) {
	const state = db()
	const now = new Date()
	const lots = liveLots(me.id)
	const balance = lots.reduce((t, l) => t + l.remaining, 0)
	state.counters.order += 1
	const folio = state.counters.order
	state.counters.ledger += 1
	const spendId = state.counters.ledger
	state.ledger.push({
		id: spendId,
		personId: me.id,
		kind: 'spend',
		amount: -product.price,
		ruleCode: null,
		sourceRef: orderFolio(folio),
		note: null,
		createdAt: now.toISOString(),
		expiresOn: null,
		remaining: 0,
	})
	let need = product.price
	for (const lot of lots) {
		if (!need) break
		const take = Math.min(lot.remaining, need)
		lot.remaining -= take
		need -= take
		state.allocations.push({ spendId, lotId: lot.id, amount: take })
	}
	state.orders.push({
		folio,
		personId: me.id,
		productId: product.id,
		companyId: me.companyId,
		price: product.price,
		cost: product.cost,
		status: 'issued',
		createdAt: now.toISOString(),
		spendId,
		code,
		codeType: 'qr',
		state: 'valid',
		validUntil: addDays(now, product.couponDays).toISOString(),
		swapsBudget: product.swaps,
		swapsUsed: 0,
	})
	notify(
		me.id,
		'coupon',
		`Tu cupón de ${product.name} está listo.`,
		ROUTES.coupons
	)
	return { folio: orderFolio(folio), code, balance: balance - product.price }
}

const EXAMPLE_CODE = 'CAC-PRUEBA01'

function giveExampleCoupon(person: LocalPerson) {
	const fixed = !db().orders.some(o => o.code === EXAMPLE_CODE)
	if (!fixed) {
		if (person.exampleCoupon) return
		if (db().orders.some(o => o.personId === person.id)) {
			person.exampleCoupon = true
			return
		}
	}
	const balance = liveLots(person.id).reduce((t, l) => t + l.remaining, 0)
	const product = db()
		.products.filter(
			p => p.status === 'live' && p.locationId && p.price <= balance
		)
		.sort((a, b) => a.price - b.price)[0]
	if (!product) return
	person.exampleCoupon = true
	issueOrder(person, product, fixed ? EXAMPLE_CODE : undefined)
}

function seedDemoCoupons() {
	const state = db()
	if (state.demo?.coupons) return
	state.demo = { ...state.demo, coupons: true }
	const quiet = state.counters.notification
	const now = new Date()
	for (const d of LOCAL_DEMO_COUPONS) {
		if (d.code && state.orders.some(o => o.code === d.code)) continue
		const product = state.products.find(p => p.id === d.product)
		if (!product) continue
		const person =
			state.people.find(p => p.employeeNumber === d.owner) ??
			createPerson(d.owner)
		const created = addDays(now, -d.daysAgo)
		state.counters.ledger += 1
		state.ledger.push({
			id: state.counters.ledger,
			personId: person.id,
			kind: 'earn',
			amount: product.price,
			ruleCode: null,
			sourceRef: 'PRUEBA',
			note: 'Yemas de prueba para cupones',
			createdAt: created.toISOString(),
			expiresOn: addMonths(created, state.config.lotMonths)
				.toISOString()
				.slice(0, 10),
			remaining: product.price,
		})
		issueOrder(person, product, d.code)
		const order = state.orders[state.orders.length - 1]
		const spend = state.ledger.find(l => l.id === order.spendId)
		order.createdAt = created.toISOString()
		if (spend) spend.createdAt = created.toISOString()
		order.validUntil = addDays(created, product.couponDays).toISOString()
		if (d.ending === 'soon') order.validUntil = addDays(now, 3).toISOString()
		if (d.ending === 'expired')
			order.validUntil = addDays(now, -5).toISOString()
		if (d.ending === 'used') {
			order.state = 'used'
			order.status = 'used'
			order.swapsUsed = order.swapsBudget
		}
		if (d.swapsUsed) order.swapsUsed = d.swapsUsed
	}
	state.notifications = state.notifications.filter(n => n.id <= quiet)
	commit()
}

export const localSessionRepository: SessionRepository = {
	async current() {
		deliverDueGrants()
		upgradeBrands()
		seedDemoCoupons()
		seedDemoPeople()
		const me = currentPerson()
		return me ? toSession(me) : null
	},

	async claim(employeeNumber) {
		const state = db()
		const person =
			state.people.find(p => p.employeeNumber === employeeNumber) ??
			createPerson(employeeNumber)
		giveExampleCoupon(person)
		upgradeBrands()
		seedDemoCoupons()
		seedDemoPeople()
		state.sessionPersonId = person.id
		commit()
		return toSession(person)
	},

	async signOut() {
		db().sessionPersonId = null
		commit()
	},
}

export const localProductRepository: ProductRepository = {
	async list() {
		return visibleProducts().sort((a, b) => a.price - b.price)
	},

	async locations() {
		return [...db().locations].sort((a, b) => a.name.localeCompare(b.name))
	},

	async categories() {
		return db().categories
	},

	async save(input) {
		const state = db()
		const fields = {
			companyId: input.companyId,
			category: input.category,
			kind: input.kind,
			name: input.name,
			blurb: input.blurb,
			detail: input.detail || null,
			includes: input.includes,
			art: input.art,
			stall: input.stall,
			cost: input.cost,
			price: input.price,
			stock: input.stock,
			swaps: input.swaps,
			couponDays: input.couponDays,
			availableFrom: input.availableFrom,
			availableUntil: input.availableUntil,
			locationId: input.locationId,
		}
		if (input.id) {
			const product =
				state.products.find(p => p.id === input.id) ??
				fail('No encontramos ese producto.')
			Object.assign(product, fields)
			commit()
			return product.id
		}
		state.counters.product += 1
		const id = `product-${state.counters.product}`
		state.products.push({
			...fields,
			id,
			folio: `PRD-${String(state.counters.product).padStart(4, '0')}`,
			stockLeft: input.stock,
			status: 'pending',
			origin: 'manual',
			originRef: null,
			hasImages: false,
			reviewNote: null,
		})
		commit()
		return id
	},

	async setStatus(id, status) {
		const product =
			db().products.find(p => p.id === id) ??
			fail('No encontramos ese producto.')
		product.status = status
		commit()
	},

	async images(id) {
		return db().images[id] ?? []
	},

	async covers(ids) {
		const images = db().images
		return new Map(
			ids.flatMap(id => {
				const cover = images[id]?.[0]
				return cover ? [[id, cover.data] as const] : []
			})
		)
	},

	async setImages(id, images) {
		db().images[id] = images.map((image, index) => ({
			...image,
			position: index + 1,
		}))
		commit()
	},
}

export const localWalletRepository: WalletRepository = {
	async balance(personId) {
		deliverDueGrants()
		const lots = liveLots(personId)
		const limit = addDays(new Date(), 60).toISOString().slice(0, 10)
		return {
			balance: lots.reduce((t, l) => t + l.remaining, 0),
			expiring60d: lots
				.filter(l => (l.expiresOn ?? '') <= limit)
				.reduce((t, l) => t + l.remaining, 0),
		}
	},

	async lots(personId) {
		return db()
			.ledger.filter(l => l.personId === personId && l.kind === 'earn')
			.sort((a, b) => (a.expiresOn ?? '').localeCompare(b.expiresOn ?? ''))
			.map(l => ({
				id: l.id,
				source: l.ruleCode === 'grant' ? 'trueque.grant' : 'chispa',
				sourceRef: l.sourceRef,
				amount: l.amount,
				remaining: l.remaining,
				expiresOn: l.expiresOn ?? '',
				createdAt: l.createdAt,
			}))
	},

	async movements(personId) {
		deliverDueGrants()
		return db()
			.ledger.filter(l => l.personId === personId)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || b.id - a.id)
			.slice(0, 100)
			.map(
				(r): Movement => ({
					id: r.id,
					kind: r.kind,
					amount: r.amount,
					sourceRef: r.sourceRef,
					label: labelOf(r),
					createdAt: r.createdAt,
				})
			)
	},

	async rules() {
		return db().rules
	},
}

export const localTradeRepository: TradeRepository = {
	async trade(productId) {
		const state = db()
		const me = requirePerson()
		const p = state.products.find(x => x.id === productId)
		if (!p || p.status !== 'live') fail('Este producto no está disponible.')
		const product = p!
		const now = new Date()
		const day = today()
		if (
			(product.availableFrom && day < product.availableFrom) ||
			(product.availableUntil && day > product.availableUntil)
		)
			fail('Este producto no está disponible en estas fechas.')
		if (product.stock !== null && product.stock - usedUnits(product.id) <= 0)
			fail('Se agotó.')
		const balance = liveLots(me.id).reduce((t, l) => t + l.remaining, 0)
		if (balance < product.price)
			fail(`Todavía no te alcanza: te faltan ${product.price - balance} yemas.`)
		const usage = budgetUsage(product.companyId, now.getFullYear())
		if (usage.assigned && usage.available < product.cost)
			fail(
				'La empresa que ofrece este producto ya usó su presupuesto de este año.'
			)
		const result = issueOrder(me, product)
		commit()
		return result
	},

	async coupons(personId) {
		return db()
			.orders.filter(o => o.personId === personId)
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map(toCard)
	},

	async receipt(folio) {
		const code = folio.trim().toUpperCase()
		const state = db()
		const order = state.orders.find(o => orderFolio(o.folio) === code)
		if (!order) return null
		const receipt: Receipt = {
			...toCard(order),
			companyId: order.companyId,
			balanceAfter: 0,
			used: state.allocations
				.filter(a => a.spendId === order.spendId)
				.map(a => {
					const lot = state.ledger.find(l => l.id === a.lotId)
					return {
						sourceRef: lot?.sourceRef ?? '',
						amount: a.amount,
						expiresOn: lot?.expiresOn ?? '',
					}
				}),
		}
		return receipt
	},

	async redeem(code) {
		const order =
			findCoupon(code) ??
			fail('No encontramos ese código. Revisa que esté bien escrito.')
		const product = db().products.find(p => p.id === order.productId)
		if (!canRedeem(currentPerson(), product?.companyId ?? ''))
			fail(
				'Este cupón es de otro puesto: lo canjea la empresa que ofrece el producto.'
			)
		if (order.state === 'used') fail('Este cupón ya se usó.')
		if (couponState(order) !== 'valid') fail('Este cupón ya venció.')
		order.swapsUsed += 1
		if (order.swapsUsed >= order.swapsBudget) {
			order.state = 'used'
			order.status = 'used'
		}
		commit()
		return order.state === 'used' ? 'used' : 'valid'
	},

	async lookup(code) {
		const me = currentPerson()
		const order = findCoupon(code)
		if (!order || !me) return null
		const product = db().products.find(p => p.id === order.productId)
		const owner = db().people.find(p => p.id === order.personId)
		const allowed =
			me.isHr || me.managedCompanyIds.includes(product?.companyId ?? '')
		if (!allowed) return null
		return {
			code: order.code,
			folio: orderFolio(order.folio),
			state: couponState(order),
			validUntil: order.validUntil,
			swapsLeft: order.swapsBudget - order.swapsUsed,
			productId: order.productId,
			productName: product?.name ?? 'Producto',
			productArt: product?.art ?? 'ticket',
			productStall: product?.stall ?? 'grana',
			productCost: product?.cost ?? 0,
			productCompany: product?.companyId ?? '',
			personName: owner?.fullName ?? '',
			employeeNumber: owner?.employeeNumber ?? '',
			canRedeem: canRedeem(me, product?.companyId ?? ''),
		}
	},
}

export const localPanelRepository: PanelRepository = {
	async budgets() {
		return db()
			.budgets.map(b => budgetUsage(b.companyId, b.period))
			.sort((a, b) => b.period - a.period)
	},

	async reviews() {
		return [...db().reviews].sort((a, b) =>
			b.createdAt.localeCompare(a.createdAt)
		)
	},

	async companies() {
		return LOCAL_COMPANIES
	},

	async reviewPrice(productId, decision, finalPrice, note) {
		const state = db()
		if (!currentPerson()?.isHr) fail('Sólo RH aprueba precios.')
		const product = state.products.find(p => p.id === productId)
		if (!product || product.status !== 'pending')
			fail('Este producto no está esperando revisión.')
		const p = product!
		const text = (note ?? '').trim()
		if (decision !== 'approved' && text.length < 10)
			fail('Escribe el motivo: la empresa lo necesita para corregir.')
		const cat = state.categories.find(c => c.code === p.category)
		if (
			decision === 'adjusted' &&
			cat &&
			(finalPrice === null ||
				finalPrice < cat.priceMin ||
				finalPrice > cat.priceMax)
		)
			fail(
				`El precio ajustado debe quedar entre ${cat.priceMin} y ${cat.priceMax} cacaos.`
			)
		state.reviews.push({
			productId,
			decision,
			finalPrice:
				decision === 'approved'
					? p.price
					: decision === 'adjusted'
						? finalPrice
						: null,
			note: text || null,
			createdAt: new Date().toISOString(),
		})
		p.status = decision === 'rejected' ? 'rejected' : 'live'
		if (decision === 'adjusted' && finalPrice !== null) p.price = finalPrice
		commit()
	},

	async companyStats(companyId) {
		return localCompanyStats(companyId)
	},
}

export const localConfigRepository: ConfigRepository = {
	async get() {
		return db().config
	},

	async set(patch) {
		Object.assign(db().config, patch)
		commit()
	},

	async setRule(code, patch) {
		const rule = db().rules.find(r => r.code === code)
		if (rule) {
			if (patch.cacaos !== undefined) rule.cacaos = patch.cacaos
			rule.monthlyCap = patch.monthlyCap
			rule.isActive = patch.isActive
		}
		commit()
	},

	async createCategory(input) {
		const categories = db().categories
		if (categories.some(c => c.code === input.code))
			fail('Ya existe una categoría con esa clave.')
		categories.push({ ...input, isActive: true })
		categories.sort((a, b) => a.position - b.position)
		commit()
	},

	async updateCategory(code, patch) {
		const cat = db().categories.find(c => c.code === code)
		if (cat) Object.assign(cat, patch)
		db().categories.sort((a, b) => a.position - b.position)
		commit()
	},

	async setBudget(companyId, period, assigned) {
		const budgets = db().budgets
		const row = budgets.find(
			b => b.companyId === companyId && b.period === period
		)
		if (row) row.assigned = assigned
		else budgets.push({ companyId, period, assigned })
		commit()
	},

	async saveLocation(input) {
		const locations = db().locations
		const fields = {
			companyId: input.companyId,
			name: input.name,
			address: input.address || null,
			reference: input.reference || null,
		}
		const existing = input.id && locations.find(l => l.id === input.id)
		if (existing) Object.assign(existing, fields)
		else
			locations.push({
				...fields,
				id: crypto.randomUUID(),
				attendantId: null,
				attendantName: null,
			})
		commit()
	},
}

export const localNotificationRepository: NotificationRepository = {
	async list() {
		const me = currentPerson()
		return db()
			.notifications.filter(n => n.personId === me?.id)
			.slice(0, 20)
			.map(n => ({
				id: n.id,
				kind: n.kind,
				body: n.body,
				link: n.link,
				read: n.read,
				createdAt: n.createdAt,
			}))
	},

	async markAllRead() {
		const me = currentPerson()
		for (const n of db().notifications) if (n.personId === me?.id) n.read = true
		commit()
	},
}

export const localDashboardRepository: DashboardRepository = {
	async load() {
		const state = db()
		const ledger = state.ledger
		const sum = (rows: LocalLedgerRow[]) =>
			rows.reduce((t, r) => t + r.amount, 0)
		const earned = ledger.filter(l => l.kind === 'earn')
		const spent = ledger.filter(l => l.kind === 'spend')
		const monthEnd = new Date()
		monthEnd.setMonth(monthEnd.getMonth() + 1, 1)
		const monthEndDay = monthEnd.toISOString().slice(0, 10)
		const start = new Date()
		start.setMonth(start.getMonth() - 5, 1)
		const months = new Map<string, { earned: number; spent: number }>()
		for (const l of ledger) {
			if (new Date(l.createdAt) < start) continue
			const key = `${l.createdAt.slice(0, 7)}-01`
			const m = months.get(key) ?? { earned: 0, spent: 0 }
			if (l.kind === 'earn') m.earned += l.amount
			if (l.kind === 'spend') m.spent -= l.amount
			months.set(key, m)
		}
		const areas = new Map<string, Set<string>>()
		for (const l of earned) {
			const area =
				state.people.find(p => p.id === l.personId)?.areaName ?? 'Sin área'
			areas.set(area, (areas.get(area) ?? new Set()).add(l.personId))
		}
		const sources = new Map<string, number>()
		for (const l of earned) {
			const label =
				state.rules.find(r => r.code === l.ruleCode)?.label ?? 'Abono'
			sources.set(label, (sources.get(label) ?? 0) + l.amount)
		}
		const top = new Map<string, number>()
		for (const o of state.orders)
			if (o.status !== 'cancelled' && o.status !== 'refunded')
				top.set(o.productId, (top.get(o.productId) ?? 0) + 1)
		return {
			totals: {
				earned: sum(earned),
				spent: -sum(spent),
				outstanding: sum(ledger),
				expiringThisMonth: ledger
					.filter(
						l =>
							l.kind === 'earn' &&
							l.remaining > 0 &&
							(l.expiresOn ?? '') < monthEndDay
					)
					.reduce((t, l) => t + l.remaining, 0),
				activePeople: new Set(earned.map(l => l.personId)).size,
				totalPeople: state.people.length,
			},
			months: [...months]
				.sort(([a], [b]) => a.localeCompare(b))
				.map(([month, v]) => ({ month, ...v })),
			areas: [...areas]
				.map(([area, people]) => ({ area, people: people.size }))
				.sort((a, b) => b.people - a.people),
			sources: [...sources]
				.map(([label, value]) => ({ label, earned: value }))
				.sort((a, b) => b.earned - a.earned),
			top: [...top]
				.map(([productId, trades]) => ({ productId, trades }))
				.sort((a, b) => b.trades - a.trades)
				.slice(0, 5),
		}
	},
}
