import type { ReactNode } from 'react'

import type { CoinId } from '@/constants/coins'
import { useCoin } from '@/context/coin/coinContext'
import { artBody } from '@/utils/artDrawing'
import { coinMarkup } from '@/utils/coin'
import { qrPaths } from '@/utils/qr'
import { SHOP_PAINT, shopParts } from '@/utils/shopMark'

export function Art({ id, label = '' }: { id: string; label?: string }) {
	const body = artBody(id)
	return (
		<svg
			className='art'
			viewBox='0 0 240 180'
			role={label ? 'img' : undefined}
			aria-label={label || undefined}
			aria-hidden={label ? undefined : true}
			focusable='false'
			dangerouslySetInnerHTML={{
				__html: `<ellipse class="a-halo" cx="120" cy="96" rx="92" ry="70"/><g class="a-shift">${body}</g><g>${body}</g>`,
			}}
		/>
	)
}

export function Coin({
	className = '',
	coin,
}: {
	className?: string
	coin?: CoinId
}) {
	const current = useCoin()
	const id = coin ?? current.id
	return (
		<svg
			className={`coin ${className}`}
			data-coin={id}
			viewBox='0 0 512 512'
			aria-hidden='true'
			focusable='false'
			dangerouslySetInnerHTML={{ __html: coinMarkup(id) }}
		/>
	)
}

export function Mark({ className = '' }: { className?: string }) {
	return (
		<svg
			className={`mark ${className}`}
			viewBox='0 0 512 512'
			aria-hidden='true'
			focusable='false'
			dangerouslySetInnerHTML={{
				__html: `<path class="mark__string" d="M146 190L256 66l110 124"/><circle class="mark__nail" cx="256" cy="60" r="26"/><g transform="rotate(-6 256 330)"><rect class="mark__board" x="44" y="186" width="424" height="290" rx="46"/><g transform="translate(256 331) scale(.5) translate(-256 -256)">${shopParts(SHOP_PAINT)}</g></g>`,
			}}
		/>
	)
}

export function Wordmark({ mark = <Mark /> }: { mark?: ReactNode }) {
	return (
		<span className='wordmark' role='img' aria-label='La tiendita'>
			{mark}
			<span aria-hidden='true'>
				<small>La</small>tiendita
			</span>
		</span>
	)
}

export function Qr({ code }: { code: string }) {
	const { eyes, cells } = qrPaths(code)
	return (
		<svg
			className='qr'
			viewBox='-1 -1 23 23'
			role='img'
			aria-label={`Código ${code}`}>
			<rect x='-1' y='-1' width='23' height='23' className='qr__bg' />
			<path d={eyes} fillRule='evenodd' />
			<path d={cells} />
		</svg>
	)
}
