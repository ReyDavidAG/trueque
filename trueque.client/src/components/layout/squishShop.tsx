import { useRef } from 'react'

import { useSquish } from '@/hooks/ui/useSquish'
import { shopParts } from '@/utils/shopMark'

const SHOP = shopParts()

export function SquishShop() {
	const host = useRef<HTMLButtonElement>(null)
	const squish = useSquish(host)

	return (
		<button
			ref={host}
			type='button'
			className='squish-shop'
			aria-label='Apachurrar la tiendita'
			onPointerDown={e => {
				e.currentTarget.setPointerCapture(e.pointerId)
				squish.press()
			}}
			onPointerUp={squish.release}
			onPointerCancel={squish.release}
			onLostPointerCapture={squish.release}
			onKeyDown={e => {
				if (e.key !== 'Enter' && e.key !== ' ') return
				e.preventDefault()
				if (!e.repeat) squish.tap()
			}}>
			<svg
				className='mark'
				viewBox='0 0 512 512'
				aria-hidden='true'
				focusable='false'
				dangerouslySetInnerHTML={{ __html: SHOP }}
			/>
		</button>
	)
}
