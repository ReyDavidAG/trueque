import { useRef, useState } from 'react'

import { BoardCard } from '@/components/market/boardCard'
import { Pager } from '@/components/market/pager'
import { ShelfBar } from '@/components/market/shelfBar'
import { Icon } from '@/components/ui/icon'
import { EmptyState, ErrorState } from '@/components/ui/stateViews'
import { ALL_CATEGORIES as ALL } from '@/constants/stall'
import { useCovers } from '@/hooks/market/useImages'
import { useShelf } from '@/hooks/market/useShelf'
import { prefersReducedMotion } from '@/utils/reducedMotion'

const PAGE_SIZE = 24

const count = (n: number) => (n === 1 ? '1 producto' : `${n} productos`)
const reachable = (n: number) => (n === 1 ? '1 te alcanza' : `${n} te alcanzan`)

function BoardSkeletons() {
	return (
		<div className='bgrid' aria-busy='true' aria-label='Cargando la tiendita'>
			{Array.from({ length: 8 }, (_, i) => (
				<div key={i} className='bcard bcard--ghost' style={{ '--i': i }}>
					<div className='ghost ghost--art' />
					<div className='ghost ghost--line' />
					<div className='ghost ghost--line is-short' />
				</div>
			))}
		</div>
	)
}

export default function MarketPage() {
	const shelf = useShelf()
	const { products, shown } = shelf
	const [paging, setPaging] = useState({ key: '', page: 0 })
	const top = useRef<HTMLElement>(null)
	const covers = useCovers(products.live)
	const filterKey = `${shelf.company}|${shelf.category}|${shelf.query}|${shelf.affordable}|${shelf.sort}`
	const page = paging.key === filterKey ? paging.page : 0
	const pages = Math.ceil(shown.length / PAGE_SIZE)
	const current = Math.min(page, Math.max(0, pages - 1))
	const slice = shown.slice(current * PAGE_SIZE, (current + 1) * PAGE_SIZE)

	const turn = (next: number) => {
		setPaging({ key: filterKey, page: next })
		const y = top.current?.getBoundingClientRect().top
		if (y !== undefined && y < 0)
			window.scrollBy({
				top: y - 80,
				behavior: prefersReducedMotion() ? 'auto' : 'smooth',
			})
	}

	const grid = products.isLoading ? (
		<BoardSkeletons />
	) : products.error ? (
		<ErrorState
			message={products.error.message}
			onRetry={() => void products.refetch()}
		/>
	) : shown.length ? (
		<>
			<div key={`${filterKey}|${current}`} className='bgrid'>
				{slice.map((p, i) => (
					<BoardCard
						key={p.id}
						product={p}
						balance={shelf.balance}
						index={i}
						cover={covers.get(p.id)}
						companyName={shelf.names.get(p.companyId)?.name ?? ''}
					/>
				))}
			</div>
			<Pager
				page={current}
				pages={pages}
				total={shown.length}
				size={PAGE_SIZE}
				onPage={turn}
			/>
		</>
	) : (
		<EmptyState
			art='closed'
			title={
				products.live.length
					? 'Nada por aquí con esos filtros'
					: 'La tiendita todavía no abre'
			}
			body={
				products.live.length
					? 'Prueba con otra búsqueda o quita los filtros para ver más.'
					: 'Tu empresa aún no publica productos. Vuelve pronto.'
			}
			onAngry={products.live.length ? shelf.reset : undefined}
		/>
	)

	const filtered =
		shelf.company !== ALL ||
		shelf.category !== ALL ||
		shelf.affordable ||
		shelf.query !== ''

	return (
		<div className='wrap wrap--wide'>
			<section ref={top} className='shelf' aria-labelledby='board-title'>
				<h1 className='sr-only' id='board-title'>
					La tienda
				</h1>
				<ShelfBar shelf={shelf} />
				{!products.isLoading && !products.error && (
					<p className='shelf__count' role='status'>
						<b>{count(shown.length)}</b>
						<span> · {reachable(shelf.fits)}</span>
						{filtered && (
							<button
								type='button'
								className='shelf__clear'
								onClick={shelf.reset}>
								<Icon name='x' />
								Quitar filtros
							</button>
						)}
					</p>
				)}
				{grid}
			</section>
		</div>
	)
}
