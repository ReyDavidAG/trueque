import { ROUTES } from '@/constants/routes'
import type {
	Grant,
	GrantEventKind,
	GrantRecipient,
	GrantScope,
} from '@/types/grantType'
import { cacaos } from '@/utils/cacaos'
import { coinWord } from '@/utils/coin'

import type { GrantRepository } from '../api/grantRepository'

import {
	addMonths,
	commit,
	currentPerson,
	db,
	fail,
	type LocalGrant,
	type LocalPerson,
	notify,
	requirePerson,
	today,
} from './localDb'
import { createPerson } from './localRepositories'
import { LOCAL_COMPANIES, LOCAL_OCCASIONS } from './localSeed'

const grantFolio = (n: number) => `REG-${String(n).padStart(4, '0')}`

const areaId = (companyId: string) => `area-${companyId}`

const scopeName = (scope: GrantScope, scopeId: string | null) => {
	if (scope === 'group') return 'Todo el grupo'
	if (scope === 'list') return 'Lista de personas'
	const company = LOCAL_COMPANIES.find(
		c => c.id === scopeId || areaId(c.id) === scopeId
	)
	if (!company) return 'Sin alcance'
	return scope === 'company' ? company.name : `Operaciones · ${company.name}`
}

function targets(scope: GrantScope, scopeId: string | null) {
	const people = db().people
	if (scope === 'group') return people
	if (scope === 'company') return people.filter(p => p.companyId === scopeId)
	if (scope === 'area') return people.filter(p => p.areaId === scopeId)
	return []
}

function event(g: LocalGrant, kind: GrantEventKind, note: string | null) {
	const state = db()
	state.counters.grantEvent += 1
	g.events.push({
		id: state.counters.grantEvent,
		kind,
		actorName: currentPerson()?.fullName ?? null,
		note,
		createdAt: new Date().toISOString(),
	})
}

const recipientOf = (
	p: LocalPerson,
	amount: number,
	note: string | null
): GrantRecipient => ({
	personId: p.id,
	fullName: p.fullName,
	employeeNumber: p.employeeNumber,
	amount,
	note,
	delivered: false,
	skippedReason: null,
})

function draftRecipients(g: LocalGrant): GrantRecipient[] {
	if (g.scope === 'list')
		return g.list.map(item => {
			const person =
				db().people.find(p => p.employeeNumber === item.employeeNumber) ??
				createPerson(item.employeeNumber)
			return recipientOf(person, item.amount, item.note)
		})
	return targets(g.scope, g.scopeId)
		.filter(p => p.id !== g.createdBy)
		.map(p => recipientOf(p, g.amount ?? 0, null))
}

function withTotals(g: LocalGrant): Grant {
	const { recipients, events, list, ...grant } = g
	void events
	void list
	const rows =
		g.status === 'draft' || g.status === 'rejected'
			? draftRecipients(g)
			: recipients
	return {
		...grant,
		people: rows.length,
		total: rows.reduce((t, r) => t + r.amount, 0),
		skipped: rows.filter(r => r.skippedReason).length,
	}
}

const findGrant = (id: string) =>
	db().grants.find(g => g.id === id) ?? fail('No encontramos ese regalo.')

const yearOf = (date: string) => Number(date.slice(0, 4))

function committedThisYear(personId: string, year: number, skip: string) {
	return db()
		.grants.filter(
			g =>
				g.id !== skip &&
				(g.status === 'scheduled' || g.status === 'delivered') &&
				yearOf(g.deliverOn) === year
		)
		.flatMap(g => g.recipients.filter(r => r.personId === personId))
		.reduce((t, r) => t + r.amount, 0)
}

function deliver(g: LocalGrant) {
	const state = db()
	const now = new Date()
	for (const r of g.recipients) {
		state.counters.ledger += 1
		state.ledger.push({
			id: state.counters.ledger,
			personId: r.personId,
			kind: 'earn',
			amount: r.amount,
			ruleCode: 'grant',
			sourceRef: g.folio,
			note: g.name.slice(0, 80),
			createdAt: now.toISOString(),
			expiresOn: addMonths(now, g.lotMonths).toISOString().slice(0, 10),
			remaining: r.amount,
		})
		r.delivered = true
		notify(
			r.personId,
			'earn',
			`Ganaste ${cacaos(r.amount)}: ${g.name}`,
			ROUTES.wallet
		)
	}
	g.status = 'delivered'
	g.deliveredAt = now.toISOString()
	event(
		g,
		'delivered',
		`${g.recipients.length} personas recibieron; 0 saltadas`
	)
}

export function deliverDueGrants() {
	const due = db().grants.filter(
		g => g.status === 'scheduled' && g.deliverOn <= today()
	)
	if (!due.length) return
	for (const g of due) deliver(g)
	commit()
}

function usage(year: number) {
	const state = db()
	const fund = state.grantFunds.find(f => f.period === year)
	if (!fund) return null
	const sum = (status: Grant['status']) =>
		state.grants
			.filter(g => g.status === status && yearOf(g.deliverOn) === year)
			.reduce((t, g) => t + withTotals(g).total, 0)
	const scheduled = sum('scheduled')
	const delivered = sum('delivered')
	const pending = sum('pending')
	return {
		period: year,
		fund: fund.amount,
		scheduled,
		delivered,
		pending,
		available: fund.amount - scheduled - delivered,
	}
}

const canSee = () => {
	const me = currentPerson()
	return !!me && (me.isHr || me.canApproveGrants)
}

const requireHr = (message: string) => {
	const me = requirePerson()
	if (!me.isHr) fail(message)
	return me
}

export const localGrantRepository: GrantRepository = {
	async list() {
		deliverDueGrants()
		if (!canSee()) fail('Sólo RH y quien autoriza ven regalos.')
		return [...db().grants]
			.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
			.map(withTotals)
	},

	async get(id) {
		deliverDueGrants()
		const g = db().grants.find(x => x.id === id)
		return g && canSee() ? withTotals(g) : null
	},

	async recipients(id) {
		const g = findGrant(id)
		const rows =
			g.status === 'draft' || g.status === 'rejected'
				? draftRecipients(g)
				: g.recipients
		return [...rows].sort((a, b) => a.fullName.localeCompare(b.fullName))
	},

	async events(id) {
		return findGrant(id).events
	},

	async occasions() {
		return LOCAL_OCCASIONS
	},

	async fund(year) {
		return usage(year)
	},

	async scopes() {
		return {
			companies: LOCAL_COMPANIES.map(c => ({
				id: c.id,
				name: c.name,
				parentId: null,
			})),
			areas: LOCAL_COMPANIES.map(c => ({
				id: areaId(c.id),
				name: `Operaciones · ${c.name}`,
				parentId: c.id,
			})),
			departments: [],
		}
	},

	async preview(scope, scopeId) {
		const me = currentPerson()
		return targets(scope, scopeId).filter(p => p.id !== me?.id).length
	},

	async save(input) {
		const me = requireHr('Sólo RH arma regalos.')
		const state = db()
		const occasion =
			LOCAL_OCCASIONS.find(o => o.code === input.occasion) ??
			fail('Elige una ocasión válida.')
		if (input.scope !== 'group' && input.scope !== 'list' && !input.scopeId)
			fail('Elige a quién va el regalo.')
		if (input.scope !== 'list' && !(input.amount && input.amount > 0))
			fail(`Pon cuántas ${coinWord()} recibe cada persona.`)
		const name = input.name.trim()
		if (name.length < 4 || name.length > 80)
			fail('Ponle al regalo un nombre de 4 a 80 letras.')
		const reason = input.reason.trim()
		if (reason.length < 20) fail('El motivo necesita al menos 20 letras.')
		const list = input.scope === 'list' ? input.list : []
		const seen = new Set<string>()
		for (const item of list) {
			const number = item.employeeNumber.trim()
			if (number === me.employeeNumber)
				fail('No puedes incluirte en un regalo que armas.')
			if (!(item.amount > 0))
				fail('Cada persona de la lista necesita un monto mayor a cero.')
			if (item.note.trim().length < 10)
				fail(
					'Cada persona de la lista necesita un motivo de al menos 10 letras.'
				)
			if (seen.has(number))
				fail(`El número ${number} está dos veces en la lista.`)
			seen.add(number)
		}
		const fields = {
			occasionCode: occasion.code,
			occasionName: occasion.name,
			name,
			reason,
			scope: input.scope,
			scopeId:
				input.scope === 'group' || input.scope === 'list'
					? null
					: input.scopeId,
			scopeName: scopeName(input.scope, input.scopeId),
			amount: input.scope === 'list' ? null : input.amount,
			deliverOn: input.deliverOn,
			lotMonths: input.lotMonths,
			list: list.map(i => ({
				employeeNumber: i.employeeNumber.trim(),
				amount: i.amount,
				note: i.note.trim(),
			})),
		}
		if (input.id) {
			const g = findGrant(input.id)
			if (g.status !== 'draft' && g.status !== 'rejected')
				fail('Sólo se editan borradores y regalos rechazados.')
			Object.assign(g, fields, { status: 'draft' })
			event(g, 'edited', null)
			commit()
			return g.id
		}
		state.counters.grant += 1
		const g: LocalGrant = {
			...fields,
			id: crypto.randomUUID(),
			folio: grantFolio(state.counters.grant),
			status: 'draft',
			createdBy: me.id,
			createdByName: me.fullName,
			createdAt: new Date().toISOString(),
			submittedAt: null,
			decidedBy: null,
			decidedByName: null,
			decidedAt: null,
			decisionNote: null,
			deliveredAt: null,
			cancelNote: null,
			people: 0,
			total: 0,
			skipped: 0,
			recipients: [],
			events: [],
		}
		state.grants.push(g)
		event(g, 'created', null)
		commit()
		return g.id
	},

	async submit(id) {
		requireHr('Sólo RH manda regalos a autorizar.')
		const state = db()
		const cfg = state.config
		const g = findGrant(id)
		if (g.status !== 'draft') fail('Sólo se manda a autorizar un borrador.')
		const limit = new Date()
		limit.setDate(limit.getDate() + cfg.grantMaxDaysAhead)
		if (g.deliverOn < today() || g.deliverOn > limit.toISOString().slice(0, 10))
			fail(
				`La entrega debe ser entre hoy y dentro de ${cfg.grantMaxDaysAhead} días.`
			)
		const rows = draftRecipients(g)
		if (!rows.length) fail('Este regalo no le llega a nadie.')
		if (g.scope === 'list' && rows.length > cfg.grantMaxList)
			fail(`Una lista puede tener hasta ${cfg.grantMaxList} personas.`)
		const year = yearOf(g.deliverOn)
		const occasion = LOCAL_OCCASIONS.find(o => o.code === g.occasionCode)
		for (const r of rows) {
			if (r.amount > cfg.grantMaxPerPerson)
				fail(
					`Cada persona puede recibir hasta ${cacaos(cfg.grantMaxPerPerson)} en un regalo.`
				)
			if (
				committedThisYear(r.personId, year, g.id) + r.amount >
				cfg.grantMaxPerYear
			)
				fail(
					`Con este regalo, ${r.fullName} pasaría de ${cacaos(cfg.grantMaxPerYear)} de regalo en el año.`
				)
			if (
				occasion?.oncePerYear &&
				state.grants.some(
					x =>
						x.id !== g.id &&
						x.occasionCode === g.occasionCode &&
						(x.status === 'scheduled' || x.status === 'delivered') &&
						yearOf(x.deliverOn) === year &&
						x.recipients.some(y => y.personId === r.personId)
				)
			)
				fail(
					`${occasion.name} se da una vez al año y ${r.fullName} ya lo tiene.`
				)
		}
		g.recipients = rows
		g.status = 'pending'
		g.submittedAt = new Date().toISOString()
		event(g, 'submitted', null)
		for (const p of state.people.filter(p => p.canApproveGrants))
			notify(
				p.id,
				'grant',
				`Hay un regalo por autorizar: «${g.name}».`,
				`/gifts/${g.id}`
			)
		commit()
	},

	async decide(id, approve, note) {
		const me = requirePerson()
		if (!me.canApproveGrants) fail('No tienes permiso para autorizar regalos.')
		const g = findGrant(id)
		if (g.status !== 'pending')
			fail('Este regalo no está esperando autorización.')
		if (g.createdBy === me.id)
			fail('No puedes autorizar un regalo que armaste.')
		if (g.recipients.some(r => r.personId === me.id))
			fail('No puedes autorizar una lista donde apareces.')
		const text = (note ?? '').trim()
		g.decidedBy = me.id
		g.decidedByName = me.fullName
		g.decidedAt = new Date().toISOString()
		g.decisionNote = text || null
		if (!approve) {
			if (text.length < 10)
				fail('Escribe el motivo del rechazo (al menos 10 letras).')
			g.status = 'rejected'
			event(g, 'rejected', text)
			notify(
				g.createdBy,
				'grant',
				`Rechazaron el regalo «${g.name}»: revisa el motivo.`,
				`/gifts/${g.id}`
			)
			commit()
			return 'rejected'
		}
		const year = yearOf(g.deliverOn)
		const fund =
			usage(year) ??
			fail(`No hay fondo de regalos para ${year}. Defínelo antes de autorizar.`)
		const total = g.recipients.reduce((t, r) => t + r.amount, 0)
		if (fund.available < total)
			fail(
				`El fondo de ${year} no alcanza: quedan ${cacaos(fund.available)} y este regalo pide ${total}.`
			)
		g.status = 'scheduled'
		event(g, 'approved', text || null)
		notify(
			g.createdBy,
			'grant',
			`Autorizaron el regalo «${g.name}».`,
			`/gifts/${g.id}`
		)
		if (g.deliverOn <= today()) deliver(g)
		commit()
		return g.status
	},

	async cancel(id, note) {
		requireHr('Sólo RH cancela regalos.')
		const g = findGrant(id)
		if (!['draft', 'pending', 'rejected', 'scheduled'].includes(g.status))
			fail('Este regalo ya no se puede cancelar.')
		const text = (note ?? '').trim()
		if (text.length < 10)
			fail('Escribe el motivo de la cancelación (al menos 10 letras).')
		g.status = 'cancelled'
		g.cancelNote = text
		event(g, 'cancelled', text)
		commit()
	},

	async setFund(year, amount) {
		const me = requirePerson()
		if (!me.canApproveGrants)
			fail('Sólo quien autoriza regalos define el fondo.')
		if (!Number.isInteger(amount) || amount < 0)
			fail('El fondo debe ser un número entero desde 0.')
		const used = usage(year)
		const committed = used ? used.scheduled + used.delivered : 0
		if (amount < committed)
			fail(
				`El fondo no puede quedar abajo de lo ya autorizado (${cacaos(committed)}).`
			)
		const funds = db().grantFunds
		const row = funds.find(f => f.period === year)
		if (row) row.amount = amount
		else funds.push({ period: year, amount })
		commit()
	},
}
