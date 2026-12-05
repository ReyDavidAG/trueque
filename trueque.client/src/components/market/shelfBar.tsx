import { Link } from 'react-router'

import { Art, Coin } from '@/components/ui/art'
import { Combobox } from '@/components/ui/combobox'
import { CountUp } from '@/components/ui/countUp'
import { Icon } from '@/components/ui/icon'
import { ROUTES } from '@/constants/routes'
import { useConfig } from '@/hooks/config/useConfig'
import type { useShelf } from '@/hooks/market/useShelf'
import { useBalance, useLots } from '@/hooks/wallet/useWallet'
import type { Product } from '@/types/productType'
import { cacaos, formatMoney } from '@/utils/cacaos'
import { cn } from '@/utils/cn'
import { coinWord } from '@/utils/coin'
import { daysUntil, shortDate } from '@/utils/dates'

import { Explainer } from './explainer'

const SOON_DAYS = 60

const count = (n: number) => (n === 1 ? '1 producto' : `${n} productos`)

function Wallet({ products }: { products: Product[] }) {
	const balance = useBalance().data?.balance ?? 0
	const value = useConfig().data?.cacaoValue ?? 5
	const lots = useLots().data ?? []
	const soon = lots.filter(
		l => l.remaining > 0 && daysUntil(l.expiresOn) <= SOON_DAYS
	)
	const soonTotal = soon.reduce((sum, l) => sum + l.remaining, 0)

	return (
		<section className='shelfbar__wallet' aria-labelledby='shelf-wallet-title'>
			<div className='shelfbar__wallet-in'>
				<div className='shelfbar__balance'>
					<Coin className='shelfbar__coin' />
					<div>
						<h2 className='shelfbar__kicker' id='shelf-wallet-title'>
							Tus {coinWord()}
						</h2>
						<p className='shelfbar__n'>
							<b className='num'>
								<CountUp to={balance} />
							</b>
							<span>{coinWord(balance)}</span>
						</p>
						<p className='shelfbar__worth'>
							≈ {formatMoney(balance * value)} para canjear
						</p>
						<p className={cn('shelfbar__soon', soonTotal > 0 && 'is-warn')}>
							<Icon name={soonTotal ? 'clock' : 'check'} />
							{soonTotal
								? `${cacaos(soonTotal)} vencen el ${shortDate(soon[0].expiresOn)}`
								: 'Ninguna vence pronto'}
						</p>
					</div>
				</div>
				<div className='shelfbar__wallet-actions'>
					<Explainer products={products} compact />
					<Link className='shelfbar__moves' to={ROUTES.wallet}>
						<span className='shelfbar__moves-txt'>Movimientos</span>
						<Icon name='arrowRight' />
					</Link>
				</div>
			</div>
		</section>
	)
}

export function ShelfBar({ shelf }: { shelf: ReturnType<typeof useShelf> }) {
	const companies = shelf.options.map(o => ({
		value: o.id,
		label: o.art ? o.name : 'Todo',
		description: count(o.count),
		leading: o.art ? (
			<span className='shelfbar__art' data-stall={o.stall} aria-hidden='true'>
				<Art id={o.art} />
			</span>
		) : undefined,
	}))
	const types = shelf.categories.map(c => ({
		value: c.id,
		label: c.label,
		description: count(c.count),
	}))

	return (
		<div className='shelfbar'>
			<Wallet products={shelf.products.live} />
			<div
				className='shelfbar__tools'
				role='search'
				aria-label='Buscar y filtrar'>
				<label className='shelfbar__search'>
					<Icon name='search' />
					<span className='sr-only'>Buscar producto</span>
					<input
						type='search'
						placeholder='Busca un producto'
						value={shelf.query}
						onChange={e => shelf.setQuery(e.target.value)}
					/>
				</label>
				<div className='shelfbar__filters'>
					<div className='shelfbar__pick'>
						<Combobox
							variant='pill'
							label='Empresa'
							prefix='Empresa'
							options={companies}
							value={shelf.company}
							onChange={shelf.setCompany}
							searchPlaceholder='Buscar empresa…'
						/>
						<Combobox
							variant='pill'
							label='Tipo'
							prefix='Tipo'
							options={types}
							value={shelf.category}
							onChange={shelf.setCategory}
							searchPlaceholder='Buscar tipo…'
						/>
					</div>
					<div className='shelfbar__prefs'>
						<label className='switch shelfbar__fit'>
							<input
								type='checkbox'
								checked={shelf.affordable}
								onChange={e => shelf.setAffordable(e.target.checked)}
							/>
							<span className='switch__track' aria-hidden='true' />
							<span className='shelfbar__fit-long'>Sólo lo que me alcanza</span>
							<span className='shelfbar__fit-short' aria-hidden='true'>
								Me alcanza
							</span>
						</label>
						<button
							className='shelfbar__sort'
							type='button'
							onClick={shelf.toggleSort}
							aria-label={`Precio: ${shelf.sort === 'desc' ? 'mayor a menor' : 'menor a mayor'}`}>
							<Icon name='sort' />
							<span aria-hidden='true'>
								Precio {shelf.sort === 'desc' ? '↓' : '↑'}
							</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	)
}
