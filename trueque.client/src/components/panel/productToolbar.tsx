import { Combobox } from '@/components/ui/combobox'
import { Icon } from '@/components/ui/icon'
import type { ProductStatus } from '@/types/productType'
import { cn } from '@/utils/cn'

export type StatusFilter = 'all' | ProductStatus
export type ProductSort = 'trades' | 'price' | 'stock' | 'name'

const FILTERS: [StatusFilter, string][] = [
	['all', 'Todos'],
	['live', 'Activos'],
	['pending', 'En revisión'],
	['paused', 'Pausados'],
	['rejected', 'Rechazados'],
	['retired', 'Retirados'],
]

const SORTS: [ProductSort, string][] = [
	['trades', 'Más cambiados'],
	['price', 'Precio'],
	['stock', 'Existencia'],
	['name', 'Nombre'],
]
const SORT_OPTIONS = SORTS.map(([value, label]) => ({ value, label }))

interface Props {
	query: string
	status: StatusFilter
	sort: ProductSort
	counts: Partial<Record<StatusFilter, number>>
	onQuery: (q: string) => void
	onStatus: (s: StatusFilter) => void
	onSort: (s: ProductSort) => void
}

export function ProductToolbar({
	query,
	status,
	sort,
	counts,
	onQuery,
	onStatus,
	onSort,
}: Props) {
	return (
		<div
			className='ptools'
			role='search'
			aria-label='Buscar y filtrar productos'>
			<label className='ptools__search'>
				<Icon name='search' />
				<span className='sr-only'>Buscar en tus productos</span>
				<input
					type='search'
					placeholder='Busca en tus productos'
					value={query}
					onChange={e => onQuery(e.target.value)}
				/>
			</label>
			<div className='ptools__row'>
				<div className='ptools__chips' role='group' aria-label='Estado'>
					{FILTERS.filter(
						([k]) => k === 'all' || k === status || (counts[k] ?? 0) > 0
					).map(([k, l]) => (
						<button
							key={k}
							type='button'
							className={cn('ptools__chip', status === k && 'is-on')}
							aria-pressed={status === k}
							onClick={() => onStatus(k)}>
							{l}
							<span className='num'>{counts[k] ?? 0}</span>
						</button>
					))}
				</div>
				<Combobox
					variant='pill'
					label='Ordenar'
					prefix='Ordenar'
					searchable={false}
					options={SORT_OPTIONS}
					value={sort}
					onChange={v => onSort(v as ProductSort)}
				/>
			</div>
		</div>
	)
}
