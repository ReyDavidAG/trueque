export type CoinId =
	| 'yema'
	| 'dona'
	| 'herradura'
	| 'kilometro'
	| 'grano'
	| 'canasta'
	| 'molde'
	| 'viga'
	| 'huesito'
	| 'latido'
	| 'escudo'
	| 'angus'

export interface CoinInfo {
	id: CoinId
	label: string
	one: string
	many: string
	gender: 'f' | 'm'
	brand: string
}

export const COIN_KEY = 'trueque.coin'
export const DEFAULT_COIN: CoinId = 'yema'

export const COINS: CoinInfo[] = [
	{
		id: 'yema',
		label: 'Yema',
		one: 'yema',
		many: 'yemas',
		gender: 'f',
		brand: 'Huevo San Juan',
	},
	{
		id: 'dona',
		label: 'Dona',
		one: 'dona',
		many: 'donas',
		gender: 'f',
		brand: 'Panovo y Vualá',
	},
	{
		id: 'herradura',
		label: 'Herradura',
		one: 'herradura',
		many: 'herraduras',
		gender: 'f',
		brand: 'Establos y campo',
	},
	{
		id: 'kilometro',
		label: 'Kilómetro',
		one: 'kilómetro',
		many: 'kilómetros',
		gender: 'm',
		brand: 'Transporte',
	},
	{
		id: 'grano',
		label: 'Grano',
		one: 'grano',
		many: 'granos',
		gender: 'm',
		brand: 'Alimento balanceado',
	},
	{
		id: 'canasta',
		label: 'Canasta',
		one: 'canasta',
		many: 'canastas',
		gender: 'f',
		brand: 'Mercado San Juan',
	},
	{
		id: 'molde',
		label: 'Molde',
		one: 'molde',
		many: 'moldes',
		gender: 'm',
		brand: 'Plasteck',
	},
	{
		id: 'viga',
		label: 'Viga',
		one: 'viga',
		many: 'vigas',
		gender: 'f',
		brand: 'Construcción',
	},
	{
		id: 'huesito',
		label: 'Huesito',
		one: 'huesito',
		many: 'huesitos',
		gender: 'm',
		brand: 'Maka',
	},
	{
		id: 'latido',
		label: 'Latido',
		one: 'latido',
		many: 'latidos',
		gender: 'm',
		brand: 'Clínica médica',
	},
	{
		id: 'escudo',
		label: 'Escudo',
		one: 'escudo',
		many: 'escudos',
		gender: 'm',
		brand: 'Armashield',
	},
	{
		id: 'angus',
		label: 'Angus',
		one: 'angus',
		many: 'angus',
		gender: 'm',
		brand: 'Corte de res',
	},
]

export const COIN_BY_ID = new Map(COINS.map(c => [c.id, c]))

export const isCoinId = (v: unknown): v is CoinId =>
	typeof v === 'string' && COIN_BY_ID.has(v as CoinId)

const COMPANY_COINS: Record<string, CoinId> = {
	valle: 'yema',
	corporativo: 'yema',
	panovo: 'dona',
	vuala: 'dona',
	establos: 'herradura',
	altos: 'kilometro',
	alimento: 'grano',
	superdona: 'canasta',
	plasteck: 'molde',
	obra: 'viga',
	maka: 'huesito',
	mirador: 'latido',
	armashield: 'escudo',
	angus: 'angus',
}

export const companyCoin = (
	companyId?: string | null,
	companyCode?: string | null
): CoinId =>
	(companyId && COMPANY_COINS[companyId]) ||
	(companyCode && COMPANY_COINS[companyCode.toLowerCase()]) ||
	DEFAULT_COIN
