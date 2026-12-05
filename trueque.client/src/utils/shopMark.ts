type Role = 'blue' | 'white' | 'front' | 'door'
export type ShopPaint = Record<Role | 'ink', string>

export const SHOP_PAINT: ShopPaint = {
	ink: '#1d2740',
	blue: '#04418e',
	white: '#fffef9',
	front: '#dbe9f6',
	door: '#f4af2d',
}

const TOP_Y = 104
const EDGE_Y = 232
const BASE_Y = 448
const TOP = [92, 174, 256, 338, 420]
const BOTTOM = [40, 148, 256, 364, 472]
const ROLES: Role[] = ['blue', 'white', 'blue', 'white']

const fill = (role: Role, paint?: ShopPaint) =>
	paint ? `fill="${paint[role]}"` : `class="shop__${role}"`

const stripes = (paint?: ShopPaint) =>
	ROLES.map((role, i) => {
		const cx = (BOTTOM[i] + BOTTOM[i + 1]) / 2
		const r = (BOTTOM[i + 1] - BOTTOM[i]) / 2
		return `<path ${fill(role, paint)} d="M${TOP[i]} ${TOP_Y}H${TOP[i + 1]}L${BOTTOM[i + 1]} ${EDGE_Y}A${r} ${r} 0 0 1 ${cx - r} ${EDGE_Y}Z"/>`
	}).join('')

const front = (paint?: ShopPaint) =>
	`<rect ${fill('front', paint)} x="84" y="${EDGE_Y - 20}" width="344" height="${BASE_Y - EDGE_Y + 20}"/><path ${fill('door', paint)} d="M196 ${BASE_Y}V330a60 60 0 0 1 120 0V${BASE_Y}Z"/>`

const roof = (paint?: ShopPaint) =>
	`<rect ${fill('blue', paint)} x="72" y="72" width="368" height="40" rx="20"/>`

const base = `<path d="M40 ${BASE_Y}H472" fill="none"/>`

export function shopParts(paint?: ShopPaint, awning = '') {
	const stroke = paint ? paint.ink : 'currentColor'
	return `<g stroke="${stroke}" stroke-width="18" stroke-linejoin="round" stroke-linecap="round">${front(paint)}<g class="shop__awning"${awning ? ` transform="${awning}"` : ''}>${stripes(paint)}${roof(paint)}</g>${base}</g>`
}

const halo = (paint: ShopPaint, awning = '') =>
	`<g stroke="${paint.white}" stroke-width="54" stroke-linejoin="round" fill="${paint.white}"><rect x="84" y="${EDGE_Y - 20}" width="344" height="${BASE_Y - EDGE_Y + 20}"/><g${awning ? ` transform="${awning}"` : ''}>${stripes({ ...paint, blue: paint.white, door: paint.white, front: paint.white })}<rect x="72" y="72" width="368" height="40" rx="20"/></g></g>`

export function shopSvg(paint = SHOP_PAINT) {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${halo(paint)}${shopParts(paint)}</svg>`
}

export function shopFrame(phase: number, paint = SHOP_PAINT) {
	const p = phase - Math.floor(phase)
	const hop = p < 0.24 ? p / 0.24 : 1
	const squash = hop < 1 ? Math.sin(hop * Math.PI * 2) * (1 - hop) * 0.05 : 0
	const sway = p < 0.36 ? p / 0.36 : 1
	const tilt = sway < 1 ? Math.sin(sway * Math.PI * 3) * (1 - sway) * 6 : 0
	const awning = tilt ? `rotate(${tilt.toFixed(2)} 256 ${TOP_Y})` : ''
	const body = `translate(256 ${BASE_Y}) scale(${(1 + squash).toFixed(3)} ${(1 - squash).toFixed(3)}) translate(-256 -${BASE_Y})`
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><g transform="${body}">${halo(paint, awning)}${shopParts(paint, awning)}</g></svg>`
}
