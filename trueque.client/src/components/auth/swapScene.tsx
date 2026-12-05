import { useId } from 'react'

import { Art, Coin } from '@/components/ui/art'
import type { CoinId } from '@/constants/coins'

const WIDTH = 960
const STALL_W = 300
const X = (WIDTH - STALL_W) / 2
const STRIPES = 7
const SLOT = { x: 480, y: 319 }
const PEAK = { x: 480, y: 178 }
const TRAY = { x: 764, y: 350 }
const VIEW = '90 60 780 330'

const COINS: { x: number; y: number; id: CoinId }[] = [
	{ x: 272, y: 344, id: 'herradura' },
	{ x: 216, y: 344, id: 'kilometro' },
	{ x: 160, y: 344, id: 'grano' },
]

const stripePath = (k: number) => {
	const top = (t: number) => X + 12 + t * (STALL_W - 24)
	const bottom = (t: number) => X - 6 + t * (STALL_W + 12)
	const a = k / STRIPES
	const b = (k + 1) / STRIPES
	return `M${bottom(a)} 100L${top(a)} 72H${top(b)}L${bottom(b)} 100z`
}

function Goods() {
	return (
		<g className='swap-goods'>
			<rect
				className='swap-good is-maiz'
				x='356'
				y='148'
				width='52'
				height='44'
				rx='4'
			/>
			<path className='swap-line' d='M382 148v44M356 162h52' />
			<path
				className='swap-good is-anil'
				d='M424 192l4-38h36l4 38zM434 154q0-14 12-14t12 14'
			/>
			<path
				className='swap-good is-grana'
				d='M486 156h38v30q0 6-6 6h-26q-6 0-6-6zM524 162q14 0 14 12t-14 12'
			/>
			<rect
				className='swap-good is-tinta'
				x='554'
				y='150'
				width='34'
				height='42'
				rx='8'
			/>
			<rect
				className='swap-good is-light'
				x='560'
				y='162'
				width='22'
				height='14'
				rx='3'
			/>
		</g>
	)
}

function Tray() {
	return <path className='swap-ticket' d='M708 344l96-14 6 28-96 14z' />
}

export function SwapScene() {
	const uid = useId().replace(/:/g, '')
	const ids = { vichy: `${uid}-vichy`, slats: `${uid}-slats` }

	return (
		<div
			className='swap'
			role='img'
			aria-label='Un puesto donde cambias tus monedas por cupones'>
			<svg
				className='swap__art'
				viewBox={VIEW}
				aria-hidden='true'
				focusable='false'>
				<defs>
					<pattern
						id={ids.vichy}
						width='10'
						height='10'
						patternUnits='userSpaceOnUse'>
						<rect width='10' height='10' className='swap-vichy-a' />
						<rect width='5' height='5' className='swap-vichy-b' />
						<rect x='5' y='5' width='5' height='5' className='swap-vichy-b' />
					</pattern>
					<pattern
						id={ids.slats}
						width='24'
						height='10'
						patternUnits='userSpaceOnUse'>
						<rect width='24' height='10' className='swap-slat-a' />
						<rect width='12' height='10' className='swap-slat-b' />
					</pattern>
				</defs>
				<ellipse
					className='swap-shadow'
					cx={WIDTH / 2}
					cy='372'
					rx='370'
					ry='22'
				/>
				<rect
					className='swap-post'
					x={X + 12}
					y='106'
					width='18'
					height='254'
					rx='6'
				/>
				<rect
					className='swap-post'
					x={X + STALL_W - 30}
					y='106'
					width='18'
					height='254'
					rx='6'
				/>
				<rect
					className='swap-shelf'
					x={X + 30}
					y='192'
					width={STALL_W - 60}
					height='10'
					rx='3'
				/>
				<Goods />
				<rect
					x={X + 30}
					y='252'
					width={STALL_W - 60}
					height='108'
					fill={`url(#${ids.slats})`}
				/>
				<rect
					x={X + 30}
					y='252'
					width={STALL_W - 60}
					height='12'
					fill={`url(#${ids.vichy})`}
				/>
				<rect
					className='swap-line'
					x={X + 30}
					y='252'
					width={STALL_W - 60}
					height='108'
				/>
				<rect
					className='swap-slab'
					x={X + 22}
					y='238'
					width={STALL_W - 44}
					height='16'
					rx='4'
				/>
				<g className='swap-plaque'>
					<rect
						className='swap-plaque__card'
						x='416'
						y='280'
						width='128'
						height='56'
						rx='8'
					/>
					<text x='480' y='303' textAnchor='middle'>
						CAMBIA AQUÍ
					</text>
					<rect
						className='swap-slot'
						x='452'
						y='315'
						width='56'
						height='8'
						rx='4'
					/>
				</g>
				<g className='swap-awning'>
					<path
						className='swap-roof'
						d={`M${X - 6} 100l18-28h${STALL_W - 24}l18 28z`}
					/>
					{Array.from({ length: STRIPES }, (_, k) => k)
						.filter(k => k % 2)
						.map(k => (
							<path key={k} className='swap-stripe' d={stripePath(k)} />
						))}
					<rect
						className='swap-roof'
						x={X - 6}
						y='98'
						width={STALL_W + 12}
						height='14'
						rx='3'
					/>
					{Array.from({ length: 8 }, (_, k) => (
						<circle
							key={k}
							className={k % 2 ? 'swap-ball is-light' : 'swap-ball'}
							cx={X + 6 + k * ((STALL_W - 12) / 7)}
							cy='116'
							r='11'
						/>
					))}
				</g>
				<Tray />
			</svg>
			{COINS.map((c, i) => (
				<span
					key={c.id}
					className='swap__coin'
					style={{
						'--x': c.x,
						'--y': c.y,
						'--dx': SLOT.x - c.x,
						'--dy': SLOT.y - c.y,
						'--k': i,
					}}>
					<Coin coin={c.id} />
				</span>
			))}
			{COINS.map((c, i) => (
				<span
					key={`burst-${c.id}`}
					className='swap__burst'
					style={{ '--x': SLOT.x, '--y': SLOT.y, '--k': i }}
				/>
			))}
			<span className='swap__glow' style={{ '--x': PEAK.x, '--y': PEAK.y }} />
			<div
				className='swap__coupon'
				style={{
					'--x': SLOT.x,
					'--y': SLOT.y,
					'--px': PEAK.x - SLOT.x,
					'--py': PEAK.y - SLOT.y,
					'--tx': TRAY.x - SLOT.x,
					'--ty': TRAY.y - SLOT.y,
				}}>
				<div className='swap-coupon'>
					<span className='swap-coupon__art'>
						<Art id='groceries' />
					</span>
					<span className='swap-coupon__body'>
						<span className='swap-coupon__pill'>Vigente</span>
						<b>Tu producto</b>
					</span>
					<span className='swap-coupon__stub'>
						<span>Cupón</span>
						<span className='num'>DSP-0427</span>
					</span>
				</div>
			</div>
			<svg
				className='swap__art'
				viewBox={VIEW}
				aria-hidden='true'
				focusable='false'>
				<path className='swap-tray__box' d='M688 352h152l-10 26H698z' />
			</svg>
		</div>
	)
}
