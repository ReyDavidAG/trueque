import { type KeyboardEvent, useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'

import { Icon } from '@/components/ui/icon'
import { EmptyState } from '@/components/ui/stateViews'
import { ROUTES } from '@/constants/routes'
import { useRequiredSession } from '@/hooks/auth/useSession'
import { useCovers } from '@/hooks/market/useImages'
import { useCompanyMap, useProducts } from '@/hooks/market/useMarket'
import { useBudgets, useCompanyStats } from '@/hooks/panel/usePanel'
import type { Product } from '@/types/productType'
import { cn } from '@/utils/cn'
import { normalizeText } from '@/utils/normalizeText'

import { PanelSummary } from './stats/panelSummary'
import { BudgetVault } from './budgetCard'
import { ProductRows } from './productRows'
import {
	type ProductSort,
	ProductToolbar,
	type StatusFilter,
} from './productToolbar'

const TABS = [
	['resumen', 'Resumen'],
	['productos', 'Productos'],
] as const
type Tab = (typeof TABS)[number][0]

const SORTS: ProductSort[] = ['trades', 'price', 'stock', 'name']
const STATUSES: StatusFilter[] = [
	'all',
	'live',
	'pending',
	'paused',
	'rejected',
	'retired',
	'draft',
]

export function CompanyPanel() {
	const session = useRequiredSession()
	const companyId = session.managedCompanyIds[0] ?? session.person.companyId
	const companies = useCompanyMap()
	const products = useProducts()
	const budgets = useBudgets()
	const [params, setParams] = useSearchParams()
	const year = new Date().getFullYear()
	const tab: Tab = params.get('vista') === 'productos' ? 'productos' : 'resumen'
	const all = useMemo(
		() => (products.data ?? []).filter(p => p.companyId === companyId),
		[products.data, companyId]
	)
	const mine = useMemo(() => all.filter(p => p.status !== 'retired'), [all])
	const budget = budgets.data?.find(
		b => b.companyId === companyId && b.period === year
	)
	const companyName =
		companies.get(companyId)?.name ?? session.person.companyName

	const setTab = (next: Tab) =>
		setParams(
			prev => {
				const p = new URLSearchParams(prev)
				if (next === 'resumen') p.delete('vista')
				else p.set('vista', next)
				return p
			},
			{ preventScrollReset: true }
		)

	const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
		if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
		const next = tab === 'resumen' ? 'productos' : 'resumen'
		setTab(next)
		document.getElementById(`panel-tab-${next}`)?.focus()
	}

	return (
		<div className='wrap'>
			<div className={cn('panel-top', budget && 'has-budget')}>
				<header className='panel-top__intro'>
					<div className='panel-top__text'>
						<p className='kicker'>{companyName}</p>
						<h1 className='h1'>Tu anaquel en La tiendita</h1>
						<p className='lede'>
							Lo que ofreces a tu gente, cómo se mueve y cuánto del presupuesto
							se ha usado.
						</p>
					</div>
					<div className='panel-actions'>
						<Link
							className='btn btn--grana panel-actions__new'
							to={ROUTES.newProduct}>
							<Icon name='plus' />
							Publicar producto
						</Link>
						<Link className='btn btn--ghost' to={ROUTES.redeem}>
							<Icon name='scan' />
							Canjear cupón
						</Link>
					</div>
				</header>
				{budget && <BudgetVault budget={budget} />}
			</div>
			<div
				className='panel-tabs'
				role='tablist'
				aria-label='Secciones de tu anaquel'
				onKeyDown={onTabKey}>
				{TABS.map(([id, label]) => (
					<button
						key={id}
						id={`panel-tab-${id}`}
						type='button'
						role='tab'
						className='panel-tabs__tab'
						aria-selected={tab === id}
						aria-controls={`panel-view-${id}`}
						tabIndex={tab === id ? 0 : -1}
						onClick={() => setTab(id)}>
						<Icon name={id === 'resumen' ? 'chart' : 'box'} />
						{label}
						{id === 'productos' && <span className='num'>{mine.length}</span>}
					</button>
				))}
			</div>
			<div
				id={`panel-view-${tab}`}
				role='tabpanel'
				aria-labelledby={`panel-tab-${tab}`}
				className='panel-view'>
				{tab === 'resumen' ? (
					<PanelSummary companyId={companyId} products={mine} />
				) : (
					<ProductsView companyId={companyId} all={all} />
				)}
			</div>
		</div>
	)
}

function ProductsView({
	companyId,
	all,
}: {
	companyId: string
	all: Product[]
}) {
	const [params, setParams] = useSearchParams()
	const stats = useCompanyStats(companyId)
	const query = params.get('q') ?? ''
	const rawStatus = params.get('estado') as StatusFilter | null
	const status: StatusFilter =
		rawStatus && STATUSES.includes(rawStatus) ? rawStatus : 'all'
	const rawSort = params.get('orden') as ProductSort | null
	const sort: ProductSort =
		rawSort && SORTS.includes(rawSort) ? rawSort : 'trades'

	const statMap = useMemo(
		() => new Map((stats.data?.products ?? []).map(s => [s.productId, s])),
		[stats.data]
	)

	const counts = useMemo(() => {
		const c: Partial<Record<StatusFilter, number>> = {
			all: all.filter(p => p.status !== 'retired').length,
		}
		for (const p of all) c[p.status] = (c[p.status] ?? 0) + 1
		return c
	}, [all])

	const shown = useMemo(() => {
		const q = normalizeText(query.trim())
		const list = all
			.filter(p =>
				status === 'all' ? p.status !== 'retired' : p.status === status
			)
			.filter(p => !q || normalizeText(`${p.name} ${p.blurb}`).includes(q))
		const trades = (p: Product) => statMap.get(p.id)?.trades ?? 0
		const stock = (p: Product) => p.stockLeft ?? Infinity
		return [...list].sort((a, b) => {
			if (sort === 'price') return b.price - a.price
			if (sort === 'stock') return stock(a) - stock(b)
			if (sort === 'name') return a.name.localeCompare(b.name)
			return trades(b) - trades(a)
		})
	}, [all, status, query, sort, statMap])

	const covers = useCovers(shown)
	const own = shown.filter(p => p.origin === 'manual')
	const fromCustodia = shown.filter(p => p.origin === 'custodia')

	const set = (key: string, value: string, fallback: string) =>
		setParams(
			prev => {
				const p = new URLSearchParams(prev)
				if (!value || value === fallback) p.delete(key)
				else p.set(key, value)
				return p
			},
			{ replace: key === 'q', preventScrollReset: true }
		)

	const filtered = query.trim() !== '' || status !== 'all'

	return (
		<>
			<ProductToolbar
				query={query}
				status={status}
				sort={sort}
				counts={counts}
				onQuery={q => set('q', q, '')}
				onStatus={s => set('estado', s, 'all')}
				onSort={s => set('orden', s, 'trades')}
			/>
			<section className='section'>
				<div className='section__head'>
					<h2 className='h3'>Tus productos</h2>
					<p className='muted'>
						Si cambias el precio o el costo, vuelve a pasar por RH.
					</p>
				</div>
				{own.length ? (
					<ProductRows products={own} covers={covers} stats={statMap} />
				) : filtered ? (
					<p className='muted'>Ningún producto coincide con el filtro.</p>
				) : (
					<EmptyState
						title='Todavía no ofreces nada'
						body='Publica tu primer producto: RH revisa el precio y en cuanto lo apruebe aparece en la tiendita.'
					/>
				)}
			</section>
			{(fromCustodia.length > 0 || !filtered) && (
				<section className='section'>
					<div className='section__head'>
						<h2 className='h3'>Llegan de Custodia</h2>
						<p className='muted'>
							Equipo dado de baja que todavía sirve. A tu empresa le cuesta $0.
						</p>
					</div>
					{fromCustodia.length ? (
						<ProductRows
							products={fromCustodia}
							covers={covers}
							stats={statMap}
						/>
					) : (
						<p className='muted'>Nada por ahora.</p>
					)}
				</section>
			)}
		</>
	)
}
