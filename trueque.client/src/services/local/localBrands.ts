import type { Company } from '@/types/panelType'
import type { ExchangeLocation, Product } from '@/types/productType'

export const LOCAL_COMPANIES: Company[] = [
	{ id: 'valle', code: 'HSJ', name: 'Huevo San Juan' },
	{ id: 'corporativo', code: 'CORP', name: 'Servicios corporativos San Juan' },
	{ id: 'panovo', code: 'PANOVO', name: 'Panovo' },
	{ id: 'vuala', code: 'VUALA', name: 'Vualá' },
	{ id: 'establos', code: 'ESTABLOS', name: 'Establos y campo' },
	{ id: 'altos', code: 'TRANSP', name: 'Transporte de carga' },
	{ id: 'alimento', code: 'ALIMENTO', name: 'Alimento balanceado' },
	{ id: 'superdona', code: 'MERCADO', name: 'Mercado San Juan' },
	{ id: 'plasteck', code: 'PLASTECK', name: 'Plasteck' },
	{ id: 'obra', code: 'OBRA', name: 'Construcción y mantenimiento' },
	{ id: 'maka', code: 'MAKA', name: 'Maka' },
	{ id: 'mirador', code: 'CLINICA', name: 'Clínica médica' },
	{ id: 'armashield', code: 'ARMASHIELD', name: 'Armashield' },
	{ id: 'angus', code: 'ANGUS', name: 'Corte de res' },
]

const AREAS: Record<string, [string, string]> = {
	valle: ['Granja', 'Producción'],
	corporativo: ['Contabilidad', 'Sistemas'],
	panovo: ['Horneado', 'Empaque'],
	vuala: ['Línea de pastelitos', 'Ventas'],
	establos: ['Ordeña', 'Campo'],
	altos: ['Reparto', 'Taller'],
	alimento: ['Molino', 'Calidad'],
	superdona: ['Piso de venta', 'Almacén'],
	plasteck: ['Termoformado', 'Mantenimiento'],
	obra: ['Herrería', 'Obra civil'],
	maka: ['Planta', 'Mercadotecnia'],
	mirador: ['Enfermería', 'Recepción'],
	armashield: ['Vigilancia', 'Monitoreo'],
	angus: ['Despiece', 'Cámara fría'],
}

const NAMES: [string, string][] = [
	['Itzel Robles', 'Gerardo Salas'],
	['Brenda Ochoa', 'Mauricio Lara'],
	['Karla Cervantes', 'Arturo Peña'],
	['Diana Montes', 'Iván Carrillo'],
	['Rosa Delgado', 'Felipe Navarro'],
	['Abril Guzmán', 'Ernesto Ibarra'],
	['Nayeli Rosas', 'Samuel Aguirre'],
	['Teresa Valdez', 'Hugo Esparza'],
	['Pamela Soto', 'Ramiro Cuevas'],
	['Liliana Mejía', 'Óscar Bravo'],
	['Fátima León', 'Diego Arellano'],
	['Claudia Pineda', 'Julián Serrano'],
	['Mónica Zamora', 'Ángel Becerra'],
	['Yolanda Rivas', 'Tomás Villalobos'],
]

export type DemoRole = 'member' | 'store'

export interface DemoUser {
	employeeNumber: string
	fullName: string
	areaName: string
	companyId: string
	role: DemoRole
}

export const LOCAL_DEMO_USERS: DemoUser[] = LOCAL_COMPANIES.flatMap((c, i) => {
	if (c.id === 'valle') return []
	const block = `3${String(i + 1).padStart(2, '0')}`
	const [member, store] = NAMES[i]
	const [areaA, areaB] = AREAS[c.id]
	return [
		{
			employeeNumber: `${block}01`,
			fullName: member,
			areaName: areaA,
			companyId: c.id,
			role: 'member' as const,
		},
		{
			employeeNumber: `${block}02`,
			fullName: store,
			areaName: areaB,
			companyId: c.id,
			role: 'store' as const,
		},
	]
})

const place = (
	companyId: string,
	name: string,
	address: string,
	attendantName: string
): ExchangeLocation => ({
	id: `${companyId}-canje`,
	companyId,
	name,
	address,
	reference: 'Presenta el cupón en ventanilla',
	attendantId: null,
	attendantName,
})

export const BRAND_LOCATIONS: ExchangeLocation[] = [
	place('corporativo', 'RH corporativo', 'Corporativo, piso 3', 'Brenda Ochoa'),
	place('panovo', 'Expendio Panovo', 'Planta de pan, acceso 2', 'Arturo Peña'),
	place('vuala', 'Tienda Vualá', 'Planta de pan, nave 4', 'Iván Carrillo'),
	place(
		'establos',
		'Tienda del establo',
		'Establo principal',
		'Felipe Navarro'
	),
	place('alimento', 'Bodega del molino', 'Molino, andén 1', 'Samuel Aguirre'),
	place(
		'superdona',
		'Mercado San Juan sucursal centro',
		'Av. Hidalgo 45',
		'Hugo Esparza'
	),
	place(
		'plasteck',
		'Almacén Plasteck',
		'Nave de termoformado',
		'Ramiro Cuevas'
	),
	place('obra', 'Taller de mantenimiento', 'Patio de servicios', 'Óscar Bravo'),
	place('maka', 'Tienda Maka', 'Planta Maka, recepción', 'Diego Arellano'),
	place('armashield', 'Caseta Armashield', 'Acceso principal', 'Ángel Becerra'),
	place(
		'angus',
		'Expendio de carne',
		'Planta de corte, mostrador',
		'Tomás Villalobos'
	),
]

export type BrandProduct = Pick<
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
>

const product = (
	companyId: string,
	p: Omit<BrandProduct, 'companyId' | 'locationId' | 'status' | 'swaps'> &
		Partial<Pick<BrandProduct, 'swaps'>>
): BrandProduct => ({
	swaps: 1,
	...p,
	companyId,
	locationId: `${companyId}-canje`,
	status: 'live',
})

export const BRAND_PRODUCTS: BrandProduct[] = [
	product('corporativo', {
		id: 'mediodia',
		art: 'halfday',
		stall: 'anil',
		kind: 'service',
		category: 'service',
		name: 'Medio día libre',
		blurb: 'Sales a medio turno, con goce de sueldo.',
		cost: 400,
		price: 80,
		stock: 12,
		couponDays: 60,
		detail: 'Avisa a tu jefe con una semana y entrega el cupón en RH.',
		includes: ['Medio turno libre', 'Con goce de sueldo'],
	}),
	product('panovo', {
		id: 'pandulce',
		art: 'cake',
		stall: 'achiote',
		kind: 'item',
		category: 'pantry',
		name: 'Caja de pan dulce surtido',
		blurb: 'Doce piezas recién horneadas.',
		cost: 150,
		price: 30,
		stock: 40,
		couponDays: 15,
		detail: 'Se recoge en el expendio de la planta de pan.',
		includes: ['12 piezas surtidas', 'Caja para llevar'],
	}),
	product('vuala', {
		id: 'pastelitos',
		art: 'cake',
		stall: 'grana',
		kind: 'item',
		category: 'pantry',
		name: 'Paquete de pastelitos',
		blurb: 'Una caja con los sabores de la semana.',
		cost: 90,
		price: 18,
		stock: 60,
		couponDays: 15,
		detail: 'Pasa por tu caja a la tienda de la nave 4.',
		includes: ['10 pastelitos empacados'],
	}),
	product('establos', {
		id: 'leche',
		art: 'mug',
		stall: 'nopal',
		kind: 'item',
		category: 'pantry',
		name: 'Leche fresca del establo',
		blurb: 'Tres litros recién ordeñados.',
		cost: 60,
		price: 12,
		stock: 80,
		couponDays: 7,
		detail: 'Se entrega en la tienda del establo de lunes a viernes.',
		includes: ['3 litros', 'Botella retornable'],
	}),
	product('alimento', {
		id: 'costal',
		art: 'plant',
		stall: 'maiz',
		kind: 'item',
		category: 'item',
		name: 'Costal de alimento para aves',
		blurb: 'Para las gallinas de traspatio.',
		cost: 250,
		price: 50,
		stock: 25,
		couponDays: 30,
		detail: 'Se carga en la bodega del molino; lleva quien te ayude.',
		includes: ['Costal de 20 kg'],
	}),
	product('superdona', {
		id: 'despensa',
		art: 'groceries',
		stall: 'grana',
		kind: 'item',
		category: 'pantry',
		name: 'Despensa básica',
		blurb: 'Arroz, frijol, aceite, café y más.',
		cost: 400,
		price: 80,
		stock: 30,
		couponDays: 30,
		detail: 'Se arma en la sucursal centro; presenta el cupón en caja.',
		includes: ['Arroz y frijol', 'Aceite', 'Café', 'Azúcar'],
	}),
	product('plasteck', {
		id: 'contenedores',
		art: 'backpack',
		stall: 'anil',
		kind: 'item',
		category: 'item',
		name: 'Juego de contenedores herméticos',
		blurb: 'Seis piezas para el lonche.',
		cost: 180,
		price: 36,
		stock: 20,
		couponDays: 30,
		detail: 'Se recoge en el almacén de la nave de termoformado.',
		includes: ['6 contenedores', 'Tapas herméticas'],
	}),
	product('obra', {
		id: 'electrica',
		art: 'wrench',
		stall: 'maiz',
		kind: 'service',
		category: 'service',
		name: 'Revisión eléctrica en casa',
		blurb: 'Un electricista del grupo revisa tu instalación.',
		cost: 600,
		price: 120,
		stock: 10,
		couponDays: 60,
		detail: 'Agenda la visita en el taller de mantenimiento.',
		includes: ['Visita de 2 horas', 'Reporte de lo que hay que cambiar'],
	}),
	product('maka', {
		id: 'croquetas',
		art: 'pet',
		stall: 'achiote',
		kind: 'item',
		category: 'item',
		name: 'Bulto de croquetas Maka',
		blurb: 'Cuatro kilos para tu perro o tu gato.',
		cost: 220,
		price: 44,
		stock: 30,
		couponDays: 30,
		detail: 'Elige perro o gato al recoger en la tienda Maka.',
		includes: ['Bulto de 4 kg'],
	}),
	product('armashield', {
		id: 'seguridad',
		art: 'umbrella',
		stall: 'anil',
		kind: 'service',
		category: 'service',
		name: 'Taller de seguridad en casa',
		blurb: 'Dos horas para cuidar tu casa y a tu familia.',
		cost: 350,
		price: 70,
		stock: 15,
		couponDays: 45,
		detail: 'El taller es el primer sábado de cada mes.',
		includes: ['Taller de 2 horas', 'Guía impresa'],
	}),
	product('angus', {
		id: 'cortes',
		art: 'tacos',
		stall: 'cacao',
		kind: 'item',
		category: 'pantry',
		name: 'Paquete de cortes para asar',
		blurb: 'Kilo y medio de cortes de res.',
		cost: 450,
		price: 90,
		stock: 20,
		couponDays: 10,
		detail: 'Se entrega congelado en el expendio de la planta de corte.',
		includes: ['1.5 kg de cortes', 'Empaque al vacío'],
	}),
]

export const BRAND_BUDGETS = BRAND_LOCATIONS.map(l => ({
	companyId: l.companyId,
	assigned: 40000,
}))
