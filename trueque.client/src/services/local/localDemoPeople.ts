import {
	addDays,
	addMonths,
	commit,
	db,
	type LocalPerson,
	orderFolio,
	usedUnits,
} from './localDb'
import { LOCAL_COMPANIES } from './localSeed'

const FIRST = [
	'Ana',
	'Luis',
	'Sofía',
	'Carlos',
	'Valeria',
	'Miguel',
	'Fernanda',
	'José',
	'Daniela',
	'Ricardo',
	'Paola',
	'Héctor',
	'Lucía',
	'Andrés',
	'Gabriela',
	'Óscar',
	'Regina',
	'Tomás',
	'Ximena',
	'Emilio',
]
const LAST = [
	'García',
	'Hernández',
	'López',
	'Martínez',
	'Ramírez',
	'Flores',
	'Torres',
	'Vázquez',
	'Castillo',
	'Morales',
	'Ortiz',
	'Rojas',
]
const AREAS = [
	'Producción',
	'Producción',
	'Calidad',
	'Logística',
	'Logística',
	'Ventas',
	'Mantenimiento',
	'Administración',
	'Recursos Humanos',
	'Granja',
	'Granja',
]
const PEOPLE = 60
const FIRST_NUMBER = 20001

function rng(seed: number) {
	let s = seed
	return () => {
		s = (s * 1664525 + 1013904223) % 4294967296
		return s / 4294967296
	}
}

export function seedDemoPeople() {
	const state = db()
	if (state.demo?.people) return
	state.demo = { ...state.demo, people: true }
	const rand = rng(20261125)
	const pick = <T>(list: T[]) => list[Math.floor(rand() * list.length)]
	const now = new Date()
	const rules = state.rules.filter(r => r.code !== 'grant' && r.cacaos)
	const products = state.products.filter(p => p.status === 'live')

	for (let i = 0; i < PEOPLE; i++) {
		const employeeNumber = String(FIRST_NUMBER + i)
		if (state.people.some(p => p.employeeNumber === employeeNumber)) continue
		const company = LOCAL_COMPANIES[i % LOCAL_COMPANIES.length]
		const areaName = pick(AREAS)
		const person: LocalPerson = {
			id: `person-${employeeNumber}`,
			employeeNumber,
			fullName: `${FIRST[i % FIRST.length]} ${pick(LAST)} ${pick(LAST)}`,
			areaId: `area-${areaName.toLowerCase().replace(/\s+/g, '-')}`,
			areaName,
			departmentName: null,
			companyId: company.id,
			companyCode: company.code,
			companyName: company.name,
			managedCompanyIds: [],
			isHr: false,
			canApproveGrants: false,
		}
		state.people.push(person)

		const lots: { id: number; createdAt: Date }[] = []
		const earns = rand() < 0.12 ? 0 : 2 + Math.floor(rand() * 7)
		for (let e = 0; e < earns; e++) {
			const rule = pick(rules)
			const created = addDays(now, -Math.floor(rand() * 345))
			const amount = (rule.cacaos ?? 10) * (1 + Math.floor(rand() * 3))
			state.counters.ledger += 1
			state.ledger.push({
				id: state.counters.ledger,
				personId: person.id,
				kind: 'earn',
				amount,
				ruleCode: rule.code,
				sourceRef: `DEM-${String(state.counters.ledger).padStart(3, '0')}`,
				note: null,
				createdAt: created.toISOString(),
				expiresOn: addMonths(created, state.config.lotMonths)
					.toISOString()
					.slice(0, 10),
				remaining: amount,
			})
			lots.push({ id: state.counters.ledger, createdAt: created })
		}

		if (rand() < 0.25) {
			const created = addDays(now, -(380 + Math.floor(rand() * 60)))
			const amount = 10 + Math.floor(rand() * 4) * 5
			state.counters.ledger += 1
			state.ledger.push({
				id: state.counters.ledger,
				personId: person.id,
				kind: 'earn',
				amount,
				ruleCode: pick(rules).code,
				sourceRef: `DEM-${String(state.counters.ledger).padStart(3, '0')}`,
				note: null,
				createdAt: created.toISOString(),
				expiresOn: addMonths(created, state.config.lotMonths)
					.toISOString()
					.slice(0, 10),
				remaining: 0,
			})
			state.counters.ledger += 1
			state.ledger.push({
				id: state.counters.ledger,
				personId: person.id,
				kind: 'expire',
				amount: -amount,
				ruleCode: null,
				sourceRef: created.toISOString().slice(0, 7),
				note: null,
				createdAt: addMonths(created, state.config.lotMonths).toISOString(),
				expiresOn: null,
				remaining: 0,
			})
		}

		const buys = Math.floor(rand() * 4)
		for (let b = 0; b < buys; b++) {
			const product = pick(products)
			if (product.stock !== null && usedUnits(product.id) >= product.stock)
				continue
			const created = addDays(now, -Math.floor(rand() * 175))
			const rows = state.ledger
				.filter(
					l =>
						l.personId === person.id &&
						l.kind === 'earn' &&
						l.remaining > 0 &&
						new Date(l.createdAt) <= created
				)
				.sort((x, y) => (x.expiresOn ?? '').localeCompare(y.expiresOn ?? ''))
			const have = rows.reduce((t, l) => t + l.remaining, 0)
			if (have < product.price) continue
			state.counters.order += 1
			const folio = state.counters.order
			state.counters.ledger += 1
			const spendId = state.counters.ledger
			state.ledger.push({
				id: spendId,
				personId: person.id,
				kind: 'spend',
				amount: -product.price,
				ruleCode: null,
				sourceRef: orderFolio(folio),
				note: null,
				createdAt: created.toISOString(),
				expiresOn: null,
				remaining: 0,
			})
			let need = product.price
			for (const lot of rows) {
				if (!need) break
				const take = Math.min(lot.remaining, need)
				lot.remaining -= take
				need -= take
				state.allocations.push({ spendId, lotId: lot.id, amount: take })
			}
			const validUntil = addDays(created, product.couponDays)
			const roll = rand()
			const used = validUntil < now ? roll < 0.75 : roll < 0.45
			state.orders.push({
				folio,
				personId: person.id,
				productId: product.id,
				companyId: person.companyId,
				price: product.price,
				cost: product.cost,
				status: used ? 'used' : 'issued',
				createdAt: created.toISOString(),
				spendId,
				code: `CAC-DEMO${String(folio).padStart(6, '0')}`,
				codeType: 'qr',
				state: used ? 'used' : 'valid',
				validUntil: validUntil.toISOString(),
				swapsBudget: product.swaps,
				swapsUsed: used ? product.swaps : 0,
			})
		}
	}
	commit()
}
