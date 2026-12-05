import { COIN_MOTIFS, type CoinShape } from '@/constants/coinMotifs'
import {
	COIN_BY_ID,
	type CoinId,
	type CoinInfo,
	DEFAULT_COIN,
} from '@/constants/coins'

let current: CoinId = DEFAULT_COIN

export const currentCoin = (): CoinInfo => COIN_BY_ID.get(current)!
export const setCurrentCoin = (id: CoinId) => {
	current = id
}

export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

export const coinWord = (n?: number, coin = currentCoin()) =>
	n === 1 ? coin.one : coin.many

export const coinThe = (plural = true, coin = currentCoin()) =>
	coin.gender === 'f'
		? `${plural ? 'las' : 'la'} ${plural ? coin.many : coin.one}`
		: `${plural ? 'los' : 'el'} ${plural ? coin.many : coin.one}`

export const coinA = (coin = currentCoin()) =>
	`${coin.gender === 'f' ? 'una' : 'un'} ${coin.one}`

export const coinTitle = (coin = currentCoin()) => capitalize(coin.many)

export const coinFirst = (coin = currentCoin()) =>
	`${coin.gender === 'f' ? 'primera' : 'primer'} ${coin.one}`

export const coinIntro = (coin = currentCoin()) =>
	coin.id === 'yema'
		? 'La yema es lo que vale del huevo. Aquí la ganas cuando ayudas a resolver un problema de la operación.'
		: `Aquí ganas ${coin.many} cuando ayudas a resolver un problema de la operación.`

export const coinAgree = (feminine: string, coin = currentCoin()) =>
	coin.gender === 'f' ? feminine : feminine.replace(/a(s?)$/, 'o$1')

const BASE = [
	'<circle class="coin__rim" cx="256" cy="256" r="246"/>',
	'<circle class="coin__face" cx="256" cy="256" r="224"/>',
	'<circle class="coin__ring" cx="256" cy="256" r="200"/>',
].join('')

const tone = (t?: string) => (t ? `var(--coin-${t})` : 'none')

function shapeMarkup(s: CoinShape) {
	const style = [
		`fill:${tone(s.fill)}`,
		`stroke:${tone(s.stroke)}`,
		s.stroke ? `stroke-width:${s.w ?? 16}` : '',
		s.dash ? `stroke-dasharray:${s.dash.join(' ')}` : '',
		s.alpha ? `opacity:${s.alpha}` : '',
	]
		.filter(Boolean)
		.join(';')
	return `<path d="${s.d}" style="${style}"/>`
}

const MARKUP = new Map<CoinId, string>()

export function coinMarkup(id: CoinId) {
	let html = MARKUP.get(id)
	if (!html) {
		html = BASE + COIN_MOTIFS[id].map(shapeMarkup).join('')
		MARKUP.set(id, html)
	}
	return html
}

const TONES = ['a', 'b', 'c', 'd', 'e', 'clara'] as const

function coinColors(id: CoinId) {
	const probe = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
	probe.setAttribute('class', 'coin')
	probe.dataset.coin = id
	probe.style.position = 'absolute'
	probe.style.visibility = 'hidden'
	document.body.append(probe)
	const css = getComputedStyle(probe)
	const read = (n: string) => css.getPropertyValue(n).trim()
	const colors = {
		rim: read('--coin-rim'),
		face: read('--color-coin-face'),
		ring: read('--color-coin-ring'),
		...Object.fromEntries(TONES.map(t => [t, read(`--coin-${t}`)])),
	} as Record<'rim' | 'face' | 'ring' | (typeof TONES)[number], string>
	probe.remove()
	return colors
}

export function coinSprite(size: number, id: CoinId = current) {
	const c = document.createElement('canvas')
	c.width = c.height = size
	const g = c.getContext('2d')
	if (!g) return c
	const colors = coinColors(id)
	g.scale(size / 512, size / 512)
	g.lineCap = g.lineJoin = 'round'
	const disc = (r: number) => {
		g.beginPath()
		g.arc(256, 256, r, 0, Math.PI * 2)
	}
	g.fillStyle = colors.rim
	disc(246)
	g.fill()
	g.fillStyle = colors.face
	disc(224)
	g.fill()
	g.strokeStyle = colors.ring
	g.lineWidth = 8
	disc(200)
	g.stroke()
	for (const s of COIN_MOTIFS[id]) {
		const p = new Path2D(s.d)
		g.globalAlpha = s.alpha ?? 1
		if (s.fill) {
			g.fillStyle = colors[s.fill]
			g.fill(p)
		}
		if (s.stroke) {
			g.strokeStyle = colors[s.stroke]
			g.lineWidth = s.w ?? 16
			g.setLineDash(s.dash ?? [])
			g.stroke(p)
		}
	}
	g.globalAlpha = 1
	g.setLineDash([])
	return c
}
