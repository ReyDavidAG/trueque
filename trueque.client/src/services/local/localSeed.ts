import type { GrantOccasion } from '@/types/grantType'
import type {
	CategoryInfo,
	ExchangeLocation,
	Product,
} from '@/types/productType'
import type { EarningRule } from '@/types/walletType'

import {
	BRAND_BUDGETS,
	BRAND_LOCATIONS,
	BRAND_PRODUCTS,
	LOCAL_COMPANIES,
} from './localBrands'

export { LOCAL_COMPANIES }

export const LOCAL_HOME_COMPANY = 'valle'
export const LOCAL_STORE_NUMBER = '10002'
export const LOCAL_HR_NUMBER = '10003'
export const LOCAL_APPROVER_NUMBER = '10004'

export const LOCAL_PROFILES: Record<
	string,
	{ fullName: string; areaName: string }
> = {
	'10001': { fullName: 'Mariana Ruiz', areaName: 'Calidad' },
	[LOCAL_STORE_NUMBER]: {
		fullName: 'Jorge Medina',
		areaName: 'Recursos Humanos',
	},
	[LOCAL_HR_NUMBER]: { fullName: 'Laura Ponce', areaName: 'RH corporativo' },
	[LOCAL_APPROVER_NUMBER]: { fullName: 'Raúl Treviño', areaName: 'Dirección' },
}

export const LOCAL_CATEGORIES: CategoryInfo[] = [
	{
		code: 'pantry',
		name: 'De la despensa',
		priceMin: 5,
		priceMax: 200,
		position: 1,
		description: 'Comida, café y básicos para llevar a casa.',
		isActive: true,
		selfService: true,
		art: 'groceries',
	},
	{
		code: 'service',
		name: 'Servicios',
		priceMin: 20,
		priceMax: 400,
		position: 2,
		description: 'Consultas, talleres y tiempo de alguien para ti.',
		isActive: true,
		selfService: true,
		art: 'chat',
	},
	{
		code: 'item',
		name: 'Artículos',
		priceMin: 20,
		priceMax: 300,
		position: 3,
		description: 'Cosas que te llevas: termos, ropa, accesorios.',
		isActive: true,
		selfService: true,
		art: 'thermos',
	},
	{
		code: 'custodia',
		name: 'De Custodia',
		priceMin: 60,
		priceMax: 800,
		position: 4,
		description: 'Equipo dado de baja que todavía sirve.',
		isActive: true,
		selfService: false,
		art: 'laptop',
	},
]

export const LOCAL_OCCASIONS: GrantOccasion[] = [
	{ code: 'christmas', name: 'Navidad', oncePerYear: true },
	{ code: 'anniversary', name: 'Aniversario', oncePerYear: true },
	{ code: 'recognition', name: 'Reconocimiento', oncePerYear: false },
	{ code: 'event', name: 'Evento', oncePerYear: false },
]

export const LOCAL_RULES: EarningRule[] = [
	{
		code: 'idea',
		label: 'Mandas una idea',
		source: 'chispa',
		cacaos: 5,
		monthlyCap: 4,
		isActive: true,
		isVariable: false,
		note: 'Premia participar, no mandar diez iguales.',
	},
	{
		code: 'review',
		label: 'Tu idea pasa a revisión',
		source: 'chispa',
		cacaos: 10,
		monthlyCap: null,
		isActive: true,
		isVariable: false,
		note: 'Quiere decir que el área la tomó en serio.',
	},
	{
		code: 'challenge',
		label: 'Publicas un reto (aceptado)',
		source: 'chispa',
		cacaos: 15,
		monthlyCap: 2,
		isActive: true,
		isVariable: false,
		note: 'Contar bien un problema también vale.',
	},
	{
		code: 'selected',
		label: 'Tu idea llega a la feria',
		source: 'chispa',
		cacaos: 60,
		monthlyCap: null,
		isActive: true,
		isVariable: false,
		note: 'La decide el comité con la rúbrica.',
	},
	{
		code: 'done',
		label: 'Tu idea se implementa',
		source: 'chispa',
		cacaos: 150,
		monthlyCap: null,
		isActive: true,
		isVariable: false,
		note: 'El impacto real es lo que más paga.',
	},
	{
		code: 'support',
		label: 'Apoyas una idea',
		source: 'chispa',
		cacaos: 0,
		monthlyCap: null,
		isActive: true,
		isVariable: false,
		note: 'Si diera cacaos, todos apoyarían todo.',
	},
	{
		code: 'grant',
		label: 'Regalo de yemas',
		source: 'rh',
		cacaos: 0,
		monthlyCap: null,
		isActive: true,
		isVariable: true,
		note: 'Lo arma RH y lo autoriza otra persona.',
	},
]

export const LOCAL_LOCATIONS: ExchangeLocation[] = [
	{
		id: 'comedor',
		companyId: 'valle',
		name: 'Comedor de planta',
		address: 'Planta norte, edificio B',
		reference: 'Junto a la caja del comedor',
		attendantId: null,
		attendantName: 'Jorge Medina',
	},
	{
		id: 'rh',
		companyId: 'valle',
		name: 'Oficina de RH',
		address: 'Corporativo, piso 2',
		reference: 'Ventanilla de atención',
		attendantId: null,
		attendantName: 'Jorge Medina',
	},
	{
		id: 'optica',
		companyId: 'altos',
		name: 'Óptica en convenio',
		address: 'Av. Juárez 210, centro',
		reference: 'Presenta el cupón en mostrador',
		attendantId: null,
		attendantName: 'Óptica Visión Clara',
	},
	{
		id: 'taller',
		companyId: 'altos',
		name: 'Taller mecánico interno',
		address: 'Patio de flotilla',
		reference: 'Agenda antes de llevar el auto',
		attendantId: null,
		attendantName: 'Raúl Ortega',
	},
	{
		id: 'it',
		companyId: 'altos',
		name: 'Mesa de soporte de IT',
		address: 'Corporativo, planta baja',
		reference: 'Con folio de Custodia',
		attendantId: null,
		attendantName: 'Soporte de IT',
	},
	{
		id: 'salud',
		companyId: 'mirador',
		name: 'Consultorio de planta',
		address: 'Planta norte, enfermería',
		reference: 'Agenda tu cita',
		attendantId: null,
		attendantName: 'Dra. Paola Núñez',
	},
	...BRAND_LOCATIONS,
]

export type SeedProduct = Pick<
	Product,
	| 'id'
	| 'companyId'
	| 'category'
	| 'kind'
	| 'name'
	| 'blurb'
	| 'detail'
	| 'includes'
	| 'art'
	| 'stall'
	| 'price'
	| 'cost'
	| 'stock'
	| 'couponDays'
	| 'swaps'
	| 'locationId'
	| 'status'
> & { origin?: Product['origin']; originRef?: string }

const SEED_PRODUCTS: SeedProduct[] = [
	{
		id: 'comida',
		art: 'plate',
		stall: 'achiote',
		kind: 'service',
		category: 'service',
		name: 'Comida corrida en el comedor',
		blurb: 'Plato fuerte, agua del día y postre.',
		cost: 80,
		price: 16,
		stock: null,
		couponDays: 30,
		swaps: 1,
		locationId: 'comedor',
		companyId: 'valle',
		status: 'live',
		detail:
			'Se canjea en el comedor de planta en cualquier turno. El cupón vale por una comida.',
		includes: ['Plato fuerte del día', 'Agua fresca', 'Postre'],
	},
	{
		id: 'termo',
		art: 'thermos',
		stall: 'anil',
		kind: 'item',
		category: 'item',
		name: 'Termo de acero 750 ml',
		blurb: 'Mantiene el café caliente todo el turno.',
		cost: 200,
		price: 40,
		stock: 18,
		couponDays: 45,
		swaps: 1,
		locationId: 'rh',
		companyId: 'valle',
		status: 'live',
		detail: 'Se recoge en la oficina de RH presentando el cupón.',
		includes: ['Termo de acero inoxidable', 'Tapa a prueba de derrames'],
	},
	{
		id: 'nutri',
		art: 'apple',
		stall: 'nopal',
		kind: 'service',
		category: 'service',
		name: 'Consulta con nutrióloga',
		blurb: 'Valoración y plan de alimentación.',
		cost: 300,
		price: 60,
		stock: null,
		couponDays: 60,
		swaps: 1,
		locationId: 'salud',
		companyId: 'mirador',
		status: 'live',
		detail:
			'Agenda tu cita en el consultorio. Incluye medición y plan para un mes.',
		includes: [
			'Medición corporal',
			'Plan de alimentación de un mes',
			'Seguimiento a las 4 semanas',
		],
	},
	{
		id: 'psico',
		art: 'chat',
		stall: 'anil',
		kind: 'service',
		category: 'service',
		name: 'Sesión de acompañamiento psicológico',
		blurb: 'Una sesión confidencial de 50 minutos.',
		cost: 400,
		price: 80,
		stock: null,
		couponDays: 90,
		swaps: 1,
		locationId: 'salud',
		companyId: 'mirador',
		status: 'live',
		detail:
			'Nadie en tu área se entera del canje: el cupón lo valida sólo el consultorio.',
		includes: ['Sesión individual de 50 minutos', 'Confidencial'],
	},
	{
		id: 'optica',
		art: 'glasses',
		stall: 'grana',
		kind: 'service',
		category: 'service',
		name: 'Examen de la vista y armazón básico',
		blurb: 'Graduación y armazón con micas sencillas.',
		cost: 900,
		price: 180,
		stock: null,
		couponDays: 90,
		swaps: 1,
		locationId: 'optica',
		companyId: 'altos',
		status: 'live',
		detail: 'En la óptica en convenio. Micas especiales se pagan aparte.',
		includes: ['Examen de la vista', 'Armazón básico', 'Micas sencillas'],
	},
	{
		id: 'taller',
		art: 'wrench',
		stall: 'maiz',
		kind: 'service',
		category: 'service',
		name: 'Afinación en el taller interno',
		blurb: 'Mano de obra de una afinación menor.',
		cost: 1250,
		price: 250,
		stock: 6,
		couponDays: 60,
		swaps: 1,
		locationId: 'taller',
		companyId: 'altos',
		status: 'live',
		detail:
			'Las refacciones van por tu cuenta. Agenda con el taller antes de llevar el auto.',
		includes: ['Mano de obra de afinación menor', 'Revisión de niveles'],
	},
	{
		id: 'cert',
		art: 'diploma',
		stall: 'cacao',
		kind: 'service',
		category: 'service',
		name: 'Vale para una certificación',
		blurb: 'Paga el examen de una certificación técnica.',
		cost: 1500,
		price: 300,
		stock: 4,
		couponDays: 120,
		swaps: 1,
		locationId: 'rh',
		companyId: 'valle',
		status: 'live',
		detail:
			'RH confirma que la certificación tiene relación con tu puesto antes de pagarla.',
		includes: ['Pago del examen', 'Constancia para tu expediente'],
	},
	{
		id: 'laptop',
		art: 'laptop',
		stall: 'cacao',
		kind: 'item',
		category: 'custodia',
		name: 'Laptop reacondicionada',
		blurb: '14 pulgadas, 8 GB, disco sólido. Revisada por IT.',
		cost: 0,
		price: 450,
		stock: 1,
		couponDays: 15,
		swaps: 1,
		locationId: 'it',
		companyId: 'altos',
		status: 'live',
		origin: 'custodia',
		originRef: 'EQ-0412',
		detail:
			'Viene de Custodia: IT la revisó y borró los datos, y contabilidad ya la dio de baja. Se entrega en soporte de IT.',
		includes: ['Laptop con cargador', 'Sistema limpio'],
	},
	{
		id: 'gorra',
		art: 'cap',
		stall: 'grana',
		kind: 'item',
		category: 'item',
		name: 'Gorra bordada del grupo',
		blurb: 'Gorra con el logo bordado.',
		cost: 175,
		price: 35,
		stock: 40,
		couponDays: 30,
		swaps: 1,
		locationId: 'rh',
		companyId: 'valle',
		status: 'pending',
		detail: 'Talla única con ajuste. Se recoge en RH.',
		includes: ['Gorra bordada'],
	},
	{
		id: 'lavado',
		art: 'wrench',
		stall: 'anil',
		kind: 'service',
		category: 'service',
		name: 'Lavado de auto en planta',
		blurb: 'Lavado exterior en el patio de flotilla.',
		cost: 150,
		price: 70,
		stock: null,
		couponDays: 30,
		swaps: 1,
		locationId: 'taller',
		companyId: 'altos',
		status: 'pending',
		detail: 'Lavado exterior con aspirado básico.',
		includes: ['Lavado exterior', 'Aspirado básico'],
	},
	{
		id: 'yoga',
		art: 'gym',
		stall: 'nopal',
		kind: 'service',
		category: 'service',
		name: 'Clase de yoga (4 sesiones)',
		blurb: 'Cuatro clases en la sala de capacitación.',
		cost: 450,
		price: 90,
		stock: 20,
		couponDays: 45,
		swaps: 4,
		locationId: 'salud',
		companyId: 'mirador',
		status: 'pending',
		detail: 'Martes y jueves al salir del turno. Trae tu tapete.',
		includes: ['4 clases de 1 hora', 'Instructora certificada'],
	},
]

export const toLocalProduct = (p: SeedProduct, i: number): Product => ({
	...p,
	folio: `PRD-${String(i + 1).padStart(4, '0')}`,
	stockLeft: p.stock,
	availableFrom: null,
	availableUntil: null,
	origin: p.origin ?? 'manual',
	originRef: p.originRef ?? null,
	hasImages: false,
	reviewNote: null,
})

export const LOCAL_PRODUCTS: Product[] = [
	...SEED_PRODUCTS,
	...BRAND_PRODUCTS,
].map(toLocalProduct)

export const LOCAL_BUDGETS = [
	{ companyId: 'valle', assigned: 120000 },
	{ companyId: 'altos', assigned: 90000 },
	{ companyId: 'mirador', assigned: 60000 },
	...BRAND_BUDGETS,
]

export const LOCAL_WELCOME_LOTS: {
	ruleCode: string
	sourceRef: string
	amount: number
	daysAgo: number
}[] = [
	{ ruleCode: 'selected', sourceRef: 'CHI-004', amount: 60, daysAgo: 300 },
	{ ruleCode: 'review', sourceRef: 'CHI-011', amount: 10, daysAgo: 250 },
	{ ruleCode: 'challenge', sourceRef: 'RET-007', amount: 15, daysAgo: 145 },
	{ ruleCode: 'idea', sourceRef: 'CHI-019', amount: 5, daysAgo: 50 },
	{ ruleCode: 'review', sourceRef: 'CHI-022', amount: 10, daysAgo: 27 },
	{ ruleCode: 'done', sourceRef: 'CHI-031', amount: 150, daysAgo: 9 },
]

export const LOCAL_DEMO_COUPONS: {
	owner: string
	product: string
	code?: string
	daysAgo: number
	ending?: 'soon' | 'used' | 'expired'
	swapsUsed?: number
}[] = [
	{
		owner: LOCAL_STORE_NUMBER,
		product: 'comida',
		code: 'CAC-PRUEBA02',
		daysAgo: 2,
	},
	{
		owner: LOCAL_STORE_NUMBER,
		product: 'termo',
		code: 'CAC-PRUEBA03',
		daysAgo: 6,
	},
	{
		owner: LOCAL_STORE_NUMBER,
		product: 'termo',
		code: 'CAC-PRUEBA04',
		daysAgo: 27,
		ending: 'soon',
	},
	{
		owner: LOCAL_STORE_NUMBER,
		product: 'cert',
		code: 'CAC-PRUEBA05',
		daysAgo: 12,
	},
	{ owner: LOCAL_STORE_NUMBER, product: 'yoga', daysAgo: 20, swapsUsed: 2 },
	{ owner: LOCAL_STORE_NUMBER, product: 'lavado', daysAgo: 18, ending: 'used' },
	{
		owner: LOCAL_STORE_NUMBER,
		product: 'nutri',
		daysAgo: 65,
		ending: 'expired',
	},
	{ owner: '10001', product: 'comida', code: 'CAC-PRUEBA06', daysAgo: 1 },
	{ owner: '10001', product: 'termo', code: 'CAC-PRUEBA07', daysAgo: 4 },
	{ owner: '10001', product: 'comida', code: 'CAC-PRUEBA08', daysAgo: 9 },
]
