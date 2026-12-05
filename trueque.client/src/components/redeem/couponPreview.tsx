import { Icon } from '@/components/ui/icon'
import type { CouponLookup } from '@/types/configType'
import { formatMoney } from '@/utils/cacaos'
import { cn } from '@/utils/cn'
import { daysUntil, shortDate } from '@/utils/dates'

import { RedeemTicket } from './redeemTicket'

function left(until: string) {
	const days = daysUntil(until)
	if (days < 0) return 'Ya venció'
	if (days <= 1) return 'Vence hoy'
	return `En ${days} días`
}

function problem(c: CouponLookup): [string, string, string] | null {
	if (c.state === 'used')
		return [
			'is-used',
			'Este cupón ya se usó',
			'No entregues nada: ya se canjeó.',
		]
	if (c.state !== 'valid')
		return [
			'is-rejected',
			'Este cupón ya venció',
			`Valía hasta el ${shortDate(c.validUntil)}. La persona puede hacer otro trueque.`,
		]
	if (!c.canRedeem)
		return [
			'is-other',
			'Este cupón es de otro anaquel',
			'Lo canjea la empresa que ofrece el producto.',
		]
	return null
}

interface Props {
	coupon: CouponLookup
	done: boolean
	busy: boolean
	onConfirm: () => void
	onClear: () => void
}

export function CouponPreview({
	coupon: c,
	done,
	busy,
	onConfirm,
	onClear,
}: Props) {
	const bad = problem(c)
	if (done)
		return (
			<article
				className='redeem-card is-done animate-tile-in'
				data-stall={c.productStall}
				aria-live='polite'>
				<div className='redeem-card__art redeem-card__ticket'>
					<RedeemTicket c={c} torn />
				</div>
				<div className='redeem-card__body'>
					<p className='kicker num'>{c.folio}</p>
					<h2
						className='h3 redeem-card__title'
						id='redeem-card-title'
						tabIndex={-1}
						autoFocus>
						Canje registrado
					</h2>
					<p className='muted'>
						{c.productName} para {c.personName}. Se descontaron{' '}
						{formatMoney(c.productCost)} del presupuesto de tu empresa.
					</p>
					<button
						className='btn btn--grana btn--block'
						type='button'
						onClick={onClear}>
						Canjear otro
					</button>
				</div>
			</article>
		)
	return (
		<article
			className={cn('redeem-card animate-tile-in', bad ? bad[0] : 'is-ok')}
			data-stall={c.productStall}
			aria-live='polite'>
			<div className='redeem-card__art redeem-card__ticket'>
				<RedeemTicket c={c} />
			</div>
			<div className='redeem-card__body'>
				<p className='kicker num'>
					{c.folio} · {c.code}
				</p>
				<h2
					className='h3 redeem-card__title'
					id='redeem-card-title'
					tabIndex={-1}
					autoFocus>
					{c.productName}
				</h2>
				<dl className='redeem-card__facts'>
					<div className='is-wide'>
						<dt>Para</dt>
						<dd>
							<b>{c.personName}</b>
							<small className='num'>No. {c.employeeNumber}</small>
						</dd>
					</div>
					<div>
						<dt>Vence</dt>
						<dd>
							<b>{shortDate(c.validUntil)}</b>
							<small>{left(c.validUntil)}</small>
						</dd>
					</div>
					<div>
						<dt>Costo</dt>
						<dd>
							<b className='num'>{formatMoney(c.productCost)}</b>
							<small>para tu empresa</small>
						</dd>
					</div>
				</dl>
				{bad ? (
					<>
						<p className='redeem-card__alert' role='alert'>
							<Icon name='info' />
							<span>
								<b>{bad[1]}</b>
								{bad[2]}
							</span>
						</p>
						<button
							className='btn btn--ghost btn--block'
							type='button'
							onClick={onClear}>
							Buscar otro código
						</button>
					</>
				) : (
					<>
						<p className='redeem-card__ok'>
							<Icon name='check' />
							<span>
								<b>Todo en orden.</b>Entrega el producto y confirma.
							</span>
						</p>
						<div className='redeem-card__actions'>
							<button
								className='btn btn--ghost btn--lg'
								type='button'
								disabled={busy}
								onClick={onClear}>
								<Icon name='x' />
								No canjear
							</button>
							<button
								className='btn btn--grana btn--lg'
								type='button'
								disabled={busy}
								onClick={onConfirm}>
								{busy ? (
									<span className='spinner' aria-hidden='true' />
								) : (
									<Icon name='check' />
								)}
								Confirmar canje
							</button>
						</div>
					</>
				)}
			</div>
		</article>
	)
}
