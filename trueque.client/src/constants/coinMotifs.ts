import {
	arc,
	circle,
	ellipse,
	polar,
	rect,
	rotated,
	wavy,
} from '@/utils/coinGeometry'

import type { CoinId } from './coins'

export type CoinTone = 'a' | 'b' | 'c' | 'd' | 'e' | 'clara'

export interface CoinShape {
	d: string
	fill?: CoinTone
	stroke?: CoinTone
	w?: number
	dash?: number[]
	alpha?: number
}

const SHINE = 0.85

function bone(): CoinShape[] {
	const cx = 256
	const cy = 256
	const deg = -45
	const at = (x: number, y: number) => {
		const c = Math.cos((deg * Math.PI) / 180)
		const s = Math.sin((deg * Math.PI) / 180)
		return [cx + x * c - y * s, cy + x * s + y * c] as const
	}
	const knobs = [
		[-112, -30],
		[-112, 30],
		[112, -30],
		[112, 30],
	].map(([x, y]) => {
		const [px, py] = at(x, y)
		return circle(px, py, 40)
	})
	const shaft = rotated(
		[
			[cx - 112, cy - 28],
			[cx + 112, cy - 28],
			[cx + 112, cy + 28],
			[cx - 112, cy + 28],
		],
		cx,
		cy,
		deg
	)
	const parts = [shaft, ...knobs]
	const [sx, sy] = at(-20, -14)
	return [
		...parts.map(d => ({ d, fill: 'b' as const, stroke: 'b' as const, w: 32 })),
		...parts.map(d => ({ d, fill: 'a' as const })),
		{ d: ellipse(sx, sy, 46, 9, deg), fill: 'clara', alpha: SHINE },
	]
}

type Pt = readonly [number, number]

const line = (pts: Pt[]) =>
	`M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

const poly = (pts: Pt[]) => `${line(pts)}Z`

function shoeTrack(steps = 48) {
	return Array.from({ length: steps + 1 }, (_, i) => {
		const deg = 232 - (i / steps) * 284
		const [x, y] = polar(0, 0, 1, deg)
		return [256 + x * 114, 248 + y * 118] as Pt
	})
}

function offset(track: Pt[], dist: (t: number) => number) {
	return track.map(([x, y], i) => {
		const [ax, ay] = track[Math.max(0, i - 1)]
		const [bx, by] = track[Math.min(track.length - 1, i + 1)]
		const len = Math.hypot(bx - ax, by - ay)
		const d = dist(i / (track.length - 1))
		return [x - ((by - ay) / len) * d, y + ((bx - ax) / len) * d] as Pt
	})
}

function horseshoe(): CoinShape[] {
	const track = shoeTrack()
	const half = (t: number) => 24 + 10 * Math.sin(Math.PI * t)
	const body = poly([
		...offset(track, half),
		...offset(track, t => -half(t)).reverse(),
	])
	const holes = [0.14, 0.27, 0.4, 0.6, 0.73, 0.86].map(t => {
		const [x, y] = track[Math.round(t * 48)]
		return { d: circle(x, y, 10), fill: 'e' as const }
	})
	return [{ d: body, fill: 'a', stroke: 'b', w: 18 }, ...holes]
}

function speedometer(): CoinShape[] {
	const needle = 312
	const tip = polar(256, 262, 112, needle)
	const side = (k: number) => polar(256, 262, 17, needle + 90 * k)
	const ticks = [150, 210, 270, 330, 390].map(deg =>
		line([polar(256, 262, 132, deg), polar(256, 262, 104, deg)])
	)
	return [
		{ d: circle(256, 262, 150), fill: 'a', stroke: 'd', w: 24 },
		{ d: arc(256, 262, 126, 334, 390), stroke: 'e', w: 22 },
		{ d: ticks.join(''), stroke: 'd', w: 16 },
		{ d: poly([tip, side(1), side(-1)]), fill: 'e', stroke: 'e', w: 10 },
		{ d: circle(256, 262, 28), fill: 'd' },
	]
}

function kernel(): CoinShape[] {
	return [
		{
			d: 'M256 110C318 106 356 124 358 174C360 244 314 326 280 390Q256 418 232 390C198 326 152 244 154 174C156 124 194 106 256 110Z',
			fill: 'a',
			stroke: 'b',
			w: 18,
		},
		{
			d: 'M256 212C294 216 306 268 292 306C284 330 270 348 256 358C242 348 228 330 220 306C206 268 218 216 256 212Z',
			fill: 'clara',
			stroke: 'b',
			w: 12,
		},
		{ d: ellipse(196, 166, 14, 30, 20), fill: 'clara', alpha: SHINE },
	]
}

function basket(): CoinShape[] {
	const handle = 'M178 266C178 112 334 112 334 266'
	return [
		{ d: handle, stroke: 'b', w: 40 },
		{ d: handle, stroke: 'a', w: 18 },
		{ d: circle(256, 232, 40), fill: 'c', stroke: 'e', w: 12 },
		{ d: 'M256 192Q260 176 274 168', stroke: 'e', w: 12 },
		{
			d: poly([
				[152, 282],
				[360, 282],
				[334, 386],
				[178, 386],
			]),
			fill: 'a',
			stroke: 'b',
			w: 18,
		},
		{ d: 'M172 320H340M182 352H330', stroke: 'b', w: 14 },
		{ d: rect(134, 256, 244, 36, 18), fill: 'd', stroke: 'b', w: 14 },
	]
}

function eggCarton(): CoinShape[] {
	const egg = (x: number, y: number): CoinShape => ({
		d: ellipse(x, y, 38, 50),
		fill: 'd',
		stroke: 'e',
		w: 12,
	})
	return [
		egg(178, 236),
		egg(334, 236),
		egg(256, 222),
		{ d: ellipse(240, 196, 10, 18, 20), fill: 'clara', alpha: SHINE },
		{
			d: 'M118 262H394L384 296C380 336 356 350 334 350C314 350 300 336 296 318C290 336 276 350 256 350C236 350 222 336 216 318C212 336 198 350 178 350C156 350 132 336 128 296Z',
			fill: 'a',
			stroke: 'b',
			w: 18,
		},
		{ d: rect(108, 250, 296, 30, 15), fill: 'c', stroke: 'b', w: 14 },
	]
}

function sprinkles(): CoinShape[] {
	return [12, 58, 104, 150, 196, 242, 288, 334].map((deg, i) => {
		const [x1, y1] = polar(256, 256, 84, deg)
		const [x2, y2] = polar(256, 256, 84, deg + (i % 2 ? 14 : -14))
		return {
			d: `M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`,
			stroke: i % 3 === 0 ? 'clara' : i % 3 === 1 ? 'd' : 'e',
			w: 13,
		} as CoinShape
	})
}

export const COIN_MOTIFS: Record<CoinId, CoinShape[]> = {
	yema: [
		{ d: circle(256, 256, 132), fill: 'a', stroke: 'b' },
		{ d: ellipse(212, 206, 42, 26, -32), fill: 'clara', alpha: SHINE },
	],
	dona: [
		{ d: circle(256, 256, 150), fill: 'a', stroke: 'b' },
		{ d: wavy(256, 256, 122, 10, 9), fill: 'c' },
		{ d: circle(256, 256, 46), fill: 'clara', stroke: 'b' },
		...sprinkles(),
		{ d: ellipse(196, 176, 30, 14, -38), fill: 'clara', alpha: SHINE },
	],
	herradura: horseshoe(),
	kilometro: speedometer(),
	grano: kernel(),
	canasta: basket(),
	molde: eggCarton(),
	viga: [
		{
			d: 'M146 168H366V214H290V298H366V344H146V298H222V214H146Z',
			fill: 'a',
			stroke: 'b',
		},
		...[
			[172, 191],
			[340, 191],
			[172, 321],
			[340, 321],
			[256, 238],
			[256, 274],
		].map(([x, y]) => ({ d: circle(x, y, 10), fill: 'c' as const })),
		{ d: ellipse(214, 182, 30, 7), fill: 'clara', alpha: SHINE },
	],
	huesito: bone(),
	latido: [
		{
			d: 'M256 364C126 282 128 156 204 156C232 156 250 176 256 194C262 176 280 156 308 156C384 156 386 282 256 364Z',
			fill: 'a',
			stroke: 'b',
		},
		{
			d: 'M170 262H212L232 220L256 304L280 236L294 262H342',
			stroke: 'clara',
			w: 16,
		},
		{ d: ellipse(204, 200, 22, 12, -40), fill: 'clara', alpha: SHINE },
	],
	escudo: [
		{
			d: 'M256 114L364 152V250C364 318 318 364 256 394C194 364 148 318 148 250V152Z',
			fill: 'a',
			stroke: 'b',
		},
		{ d: 'M224 254V224A32 32 0 0 1 288 224V254', stroke: 'c', w: 18 },
		{ d: rect(204, 246, 104, 84, 14), fill: 'c' },
		{ d: circle(256, 278, 12), fill: 'clara' },
		{ d: 'M250 282H262L266 310H246Z', fill: 'clara' },
		{ d: ellipse(196, 178, 26, 10, -22), fill: 'clara', alpha: SHINE },
	],
	angus: [
		{ d: ellipse(146, 206, 56, 26, -16), fill: 'a' },
		{ d: ellipse(366, 206, 56, 26, 16), fill: 'a' },
		{ d: ellipse(152, 208, 32, 12, -16), fill: 'd' },
		{ d: ellipse(360, 208, 32, 12, 16), fill: 'd' },
		{
			d: 'M186 156Q256 120 326 156Q352 230 324 306Q308 362 256 372Q204 362 188 306Q160 230 186 156Z',
			fill: 'a',
		},
		{ d: ellipse(256, 326, 66, 42), fill: 'd' },
		{ d: ellipse(232, 326, 11, 15, -15), fill: 'a' },
		{ d: ellipse(280, 326, 11, 15, 15), fill: 'a' },
		{ d: circle(214, 230, 15), fill: 'clara' },
		{ d: circle(298, 230, 15), fill: 'clara' },
	],
}
