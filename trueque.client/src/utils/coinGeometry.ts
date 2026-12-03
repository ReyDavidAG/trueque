const f = (n: number) => Math.round(n * 10) / 10
const rad = (deg: number) => (deg * Math.PI) / 180

export const polar = (cx: number, cy: number, r: number, deg: number) =>
	[cx + r * Math.cos(rad(deg)), cy + r * Math.sin(rad(deg))] as const

export const circle = (cx: number, cy: number, r: number) =>
	`M${f(cx - r)} ${f(cy)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

export function ellipse(
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	deg = 0
) {
	const dx = rx * Math.cos(rad(deg))
	const dy = rx * Math.sin(rad(deg))
	const a = `${f(cx + dx)} ${f(cy + dy)}`
	const b = `${f(cx - dx)} ${f(cy - dy)}`
	return `M${a}A${rx} ${ry} ${deg} 1 0 ${b}A${rx} ${ry} ${deg} 1 0 ${a}Z`
}

export function arc(
	cx: number,
	cy: number,
	r: number,
	from: number,
	to: number
) {
	const [x1, y1] = polar(cx, cy, r, from)
	const [x2, y2] = polar(cx, cy, r, to)
	const large = to - from > 180 ? 1 : 0
	return `M${f(x1)} ${f(y1)}A${r} ${r} 0 ${large} 1 ${f(x2)} ${f(y2)}`
}

export const rect = (x: number, y: number, w: number, h: number, r = 0) =>
	r
		? `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
		: `M${x} ${y}h${w}v${h}h${-w}Z`

export function wavy(
	cx: number,
	cy: number,
	r: number,
	amp: number,
	waves: number
) {
	const pts = Array.from({ length: 120 }, (_, i) => {
		const deg = i * 3
		const [x, y] = polar(cx, cy, r + amp * Math.sin(rad(deg * waves)), deg)
		return `${f(x)} ${f(y)}`
	})
	return `M${pts.join('L')}Z`
}

export function rotated(
	points: [number, number][],
	cx: number,
	cy: number,
	deg: number
) {
	const c = Math.cos(rad(deg))
	const s = Math.sin(rad(deg))
	const pts = points.map(([x, y]) => {
		const dx = x - cx
		const dy = y - cy
		return `${f(cx + dx * c - dy * s)} ${f(cy + dx * s + dy * c)}`
	})
	return `M${pts.join('L')}Z`
}
