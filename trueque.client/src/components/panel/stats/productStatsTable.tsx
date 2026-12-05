import { useState } from 'react'

import { Art } from '@/components/ui/art'
import { Combobox } from '@/components/ui/combobox'
import { Icon } from '@/components/ui/icon'
import type { ProductStat } from '@/types/panelType'
import type { Product } from '@/types/productType'
import { cn } from '@/utils/cn'
import { coinTitle } from '@/utils/coin'

import { fmt, isLowStock } from './statsUtils'

type SortKey = 'trades' | 'yemas' | 'pending' | 'canAfford'

const columns = (): [SortKey, string][] => [
	['trades', 'Trueques'],
	['yemas', coinTitle()],
	['pending', 'Por canjear'],
	['canAfford', 'Les alcanza'],
]

export function ProductStatsTable({
	stats,
	products,
}: {
	stats: ProductStat[]
	products: Product[]
}) {
	const [sort, setSort] = useState<SortKey>('trades')
	const cols = columns()
	const byId = new Map(products.map(p => [p.id, p]))
	const rows = stats
		.filter(s => byId.has(s.productId))
		.sort((a, b) => b[sort] - a[sort])

	return (
		<section className='dash-card pstats' aria-labelledby='pstats-title'>
			<header>
				<h2 className='h4' id='pstats-title'>
					Cómo va cada producto
				</h2>
				<Combobox
					variant='pill'
					label='Ordenar por'
					prefix='Ordenar por'
					searchable={false}
					options={cols.map(([value, label]) => ({ value, label }))}
					value={sort}
					onChange={v => setSort(v as SortKey)}
				/>
			</header>
			{rows.length ? (
				<table className='pstats__table'>
					<thead>
						<tr>
							<th scope='col'>Producto</th>
							{cols.map(([k, l]) => (
								<th
									key={k}
									scope='col'
									aria-sort={sort === k ? 'descending' : undefined}>
									<button
										type='button'
										className={cn('pstats__th', sort === k && 'is-on')}
										onClick={() => setSort(k)}>
										{l}
									</button>
								</th>
							))}
							<th scope='col'>Canjeados</th>
							<th scope='col'>Existencia</th>
						</tr>
					</thead>
					<tbody>
						{rows.map(s => {
							const p = byId.get(s.productId)!
							const low = isLowStock(p)
							return (
								<tr key={s.productId} data-stall={p.stall}>
									<th scope='row'>
										<span className='pstats__art' aria-hidden='true'>
											<Art id={p.art} />
										</span>
										<span className='pstats__name'>
											{p.name}
											<small>
												{s.trades30d
													? `${s.trades30d} en los últimos 30 días`
													: 'Sin trueques este mes'}
											</small>
										</span>
									</th>
									<td data-label='Trueques' className='num'>
										{fmt(s.trades)}
									</td>
									<td data-label={coinTitle()} className='num'>
										{fmt(s.yemas)}
									</td>
									<td data-label='Por canjear' className='num'>
										{fmt(s.pending)}
									</td>
									<td data-label='Les alcanza' className='num'>
										{fmt(s.canAfford)}
									</td>
									<td data-label='Canjeados' className='num'>
										{fmt(s.used)}
									</td>
									<td
										data-label='Existencia'
										className={cn('num', low && 'is-low')}>
										{p.stock === null ? (
											'Sin límite'
										) : (
											<>
												{low && <Icon name='info' />}
												{p.stockLeft} de {p.stock}
											</>
										)}
									</td>
								</tr>
							)
						})}
					</tbody>
				</table>
			) : (
				<p className='muted small'>Todavía no hay productos.</p>
			)}
		</section>
	)
}
