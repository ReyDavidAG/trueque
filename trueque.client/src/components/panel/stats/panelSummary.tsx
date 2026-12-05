import { BarList } from '@/components/dashboard/barList'
import { ErrorState } from '@/components/ui/stateViews'
import { useCompanyStats } from '@/hooks/panel/usePanel'
import type { CompanyStats } from '@/types/panelType'
import type { Product } from '@/types/productType'

import { AttentionList } from './attentionList'
import { PanelKpis } from './panelKpis'
import { ProductStatsTable } from './productStatsTable'
import { fmt, pct } from './statsUtils'
import { TradesChart } from './tradesChart'
import { YemasOverview } from './yemasOverview'

export function PanelSummary({
	companyId,
	products,
}: {
	companyId: string
	products: Product[]
}) {
	const stats = useCompanyStats(companyId)
	if (stats.isLoading)
		return <p className='muted summary__loading'>Calculando…</p>
	if (stats.error || !stats.data)
		return (
			<ErrorState
				message={stats.error?.message ?? ''}
				onRetry={() => void stats.refetch()}
			/>
		)
	return <Summary stats={stats.data} products={products} />
}

function Summary({
	stats: s,
	products,
}: {
	stats: CompanyStats
	products: Product[]
}) {
	return (
		<div className='summary'>
			<PanelKpis stats={s} products={products} />
			<div className='summary__pair'>
				<AttentionList stats={s} products={products} />
				<TradesChart months={s.months} />
			</div>
			<ProductStatsTable stats={s.products} products={products} />
			<div className='summary__pair'>
				<BarList
					title='Tus cupones'
					note='Los vencidos no se descuentan de tu presupuesto.'
					rows={[
						['Por canjear', s.coupons.pending],
						['Vencen en 7 días', s.coupons.expiringSoon],
						['Canjeados', s.coupons.used],
						['Vencidos', s.coupons.expired],
					].map(([label, n]) => ({
						key: String(label),
						label: String(label),
						value: Number(n),
						display: fmt(Number(n)),
						hot: label === 'Vencen en 7 días' && Number(n) > 0,
					}))}
				/>
				<BarList
					title='Quién te compra, por área'
					tone='alt'
					note={`${fmt(s.buyers.total)} personas han cambiado algo de tu anaquel.`}
					rows={s.buyers.byArea.slice(0, 8).map(a => ({
						key: a.area,
						label: a.area,
						value: a.people,
						display: `${pct(a.people, s.buyers.total)}%`,
					}))}
				/>
			</div>
			<YemasOverview yemas={s.yemas} byCompany={s.yemasByCompany} />
		</div>
	)
}
