import { useRef, useState } from 'react'
import { Link } from 'react-router'

import { CouponFlow } from '@/components/coupons/couponFlow'
import { Ticket3d as Ticket } from '@/components/coupons/ticket3d'
import { Icon } from '@/components/ui/icon'
import { EmptyState, ErrorState } from '@/components/ui/stateViews'
import { ROUTES } from '@/constants/routes'
import { useLocationMap } from '@/hooks/market/useMarket'
import { useCoupons } from '@/hooks/wallet/useWallet'
import type { CouponCard } from '@/types/tradeType'
import { prefersReducedMotion } from '@/utils/reducedMotion'

const STACKED = '(max-width: 899px)'

export function ProfileCoupons() {
	const coupons = useCoupons()
	const places = useLocationMap()
	const [picked, setPicked] = useState<string | null>(null)
	const flow = useRef<HTMLElement>(null)
	const list = coupons.data ?? []
	const valid = list.filter(c => c.state === 'valid')
	const past = list.filter(c => c.state !== 'valid')
	const selected =
		list.find(c => c.orderFolio === picked) ?? valid[0] ?? past[0] ?? null
	const pick = (folio: string) => {
		setPicked(folio)
		if (folio === selected?.orderFolio) return
		flow.current?.focus({ preventScroll: true })
		if (!matchMedia(STACKED).matches) return
		flow.current?.scrollIntoView({
			behavior: prefersReducedMotion() ? 'auto' : 'smooth',
			block: 'start',
		})
	}
	const placeOf = (c: CouponCard) =>
		(c.locationId && places.get(c.locationId)?.name) || 'Por confirmar'
	const ticket = (c: CouponCard, i: number) => (
		<Ticket
			key={c.orderFolio}
			c={c}
			i={i}
			place={placeOf(c)}
			selected={c.orderFolio === selected?.orderFolio}
			onSelect={() => pick(c.orderFolio)}
		/>
	)

	if (coupons.error)
		return (
			<ErrorState
				message={coupons.error.message}
				onRetry={() => void coupons.refetch()}
			/>
		)

	if (!selected)
		return coupons.isLoading ? null : (
			<EmptyState
				title='Todavía no tienes cupones vigentes'
				body='Cuando hagas un trueque, aquí aparece tu cupón con su código.'
				action={
					<Link className='btn btn--grana' to={ROUTES.market}>
						Ver la tiendita
					</Link>
				}
			/>
		)

	return (
		<>
			<p className='muted small profile-block__note'>
				Enséñalos donde se canjean. El lugar escanea el código y listo.
			</p>
			<div className='coupons-split'>
				<div className='coupons-split__list'>
					{valid.length > 0 && (
						<ul className='tickets' role='list'>
							{valid.map(ticket)}
						</ul>
					)}
					{past.length > 0 && (
						<details
							className='coupons-past'
							open={valid.length === 0 || undefined}>
							<summary>
								Usados y vencidos
								<span className='profile-badge'>{past.length}</span>
								<Icon name='chevronDown' className='coupons-past__chev' />
							</summary>
							<ul className='tickets' role='list'>
								{past.map((c, i) => ticket(c, i + valid.length))}
							</ul>
						</details>
					)}
				</div>
				<aside ref={flow} className='coupons-split__flow' tabIndex={-1}>
					<CouponFlow c={selected} place={placeOf(selected)} />
				</aside>
			</div>
		</>
	)
}
