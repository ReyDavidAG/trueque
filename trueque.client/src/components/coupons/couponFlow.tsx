import { useRef, useState } from 'react'
import { Link } from 'react-router'

import { Icon } from '@/components/ui/icon'
import { ROUTES } from '@/constants/routes'
import type { CouponCard } from '@/types/tradeType'
import { cacaos } from '@/utils/cacaos'
import { cn } from '@/utils/cn'
import { shortDate } from '@/utils/dates'

import { RedeemGuide } from './redeemGuide'

const SOON_DAYS = 7
const DAY = 86_400_000

const STATE = {
	valid: ['Vigente', 'is-live'],
	used: ['Usado', 'is-used'],
	expired: ['Venció', 'is-rejected'],
	disabled: ['Cancelado', 'is-rejected'],
} as const

function expiry(c: CouponCard, days: number): [string, string] {
	if (c.state === 'used') return ['Se canjeó', 'Ya no se puede usar']
	if (c.state === 'disabled') return ['Cancelado', 'Se dio de baja']
	if (c.state === 'expired')
		return [`Venció el ${shortDate(c.validUntil)}`, 'Sin canjearse']
	return [
		`Vence el ${shortDate(c.validUntil)}`,
		days <= 1 ? 'Vence hoy' : `Quedan ${days} días`,
	]
}

export function CouponFlow({ c, place }: { c: CouponCard; place: string }) {
	const [now] = useState(Date.now)
	const [guide, setGuide] = useState(false)
	const opener = useRef<HTMLButtonElement>(null)
	const days = Math.ceil((new Date(c.validUntil).getTime() - now) / DAY)
	const live = c.state === 'valid'
	const soon = live && days <= SOON_DAYS
	const [label, cls] = STATE[c.state]
	const [until, left] = expiry(c, days)
	const uses =
		c.swapsBudget > 1
			? `${Math.max(0, c.swapsBudget - c.swapsUsed)} de ${c.swapsBudget} usos`
			: null
	const close = () => {
		setGuide(false)
		opener.current?.focus()
	}

	return (
		<section
			className={cn('coupon-flow', !live && 'is-off')}
			aria-labelledby='coupon-flow-title'>
			<header className='coupon-flow__head'>
				<h2 className='h4' id='coupon-flow-title'>
					{c.productName}
				</h2>
				<span className={cn('pill', soon ? 'is-soon' : cls)}>
					{soon && <Icon name='clock' />}
					{soon ? 'Por vencer' : label}
				</span>
			</header>
			<dl className='coupon-flow__meta'>
				<div>
					<dt>Fecha</dt>
					<dd>{shortDate(c.createdAt)}</dd>
				</div>
				<div>
					<dt>Folio</dt>
					<dd className='num'>{c.orderFolio}</dd>
				</div>
				<div>
					<dt>Pagaste</dt>
					<dd>{cacaos(c.price)}</dd>
				</div>
			</dl>
			<div className='coupon-flow__code'>
				<p className='coupon-flow__label'>Código de canje</p>
				<p className='num coupon-flow__value'>{c.code}</p>
				<dl className='coupon-flow__facts'>
					<div className={cn(soon && 'is-soon')}>
						<dt>
							<Icon name='clock' />
							Caducidad
						</dt>
						<dd>
							<b>{until}</b>
							<span>{left}</span>
						</dd>
					</div>
					<div>
						<dt>
							<Icon name='pin' />
							Dónde
						</dt>
						<dd>
							<b>{place}</b>
							{uses && <span>{uses}</span>}
						</dd>
					</div>
				</dl>
			</div>
			<div className='coupon-flow__actions'>
				{live && (
					<button
						ref={opener}
						type='button'
						className='btn btn--grana'
						onClick={() => setGuide(true)}>
						<Icon name='info' />
						¿Cómo canjear?
					</button>
				)}
				<Link className='btn btn--ghost' to={ROUTES.receipt(c.orderFolio)}>
					<Icon name='ticket' />
					Ver recibo
				</Link>
			</div>
			{live && (
				<RedeemGuide open={guide} place={place} code={c.code} onClose={close} />
			)}
		</section>
	)
}
