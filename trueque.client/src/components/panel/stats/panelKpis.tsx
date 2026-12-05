import { Icon, type IconName } from '@/components/ui/icon'
import type { CompanyStats } from '@/types/panelType'
import type { Product } from '@/types/productType'
import { formatMoney } from '@/utils/cacaos'
import { stagger } from '@/utils/stagger'

import { fmt, pct } from './statsUtils'

export function PanelKpis({
	stats,
	products,
}: {
	stats: CompanyStats
	products: Product[]
}) {
	const live = products.filter(p => p.status === 'live').length
	const pending = products.filter(p => p.status === 'pending').length
	const [prev, current] = stats.months.slice(-2).map(m => m.trades)
	const diff = (current ?? 0) - (prev ?? 0)
	const c = stats.coupons
	const closed = c.used + c.expired + c.pending
	const items: [IconName, string, string, string][] = [
		[
			'store',
			'Productos activos',
			`${live} de ${products.length}`,
			pending ? `${pending} esperando a RH` : 'Nada en revisión',
		],
		[
			'ticket',
			'Trueques este mes',
			fmt(current ?? 0),
			diff === 0
				? 'Igual que el mes pasado'
				: `${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff))} contra el mes pasado`,
		],
		[
			'scan',
			'Cupones por canjear',
			fmt(c.pending),
			c.pending
				? `${formatMoney(c.pendingCost)} comprometidos`
				: 'Nada pendiente',
		],
		[
			'check',
			'Tasa de canje',
			`${pct(c.used, closed)}%`,
			`${fmt(c.used)} canjeados · ${fmt(c.expired)} vencidos`,
		],
	]
	return (
		<dl className='kpis panel-kpis'>
			{items.map(([ic, k, v, note], i) => (
				<div key={k} className='kpi animate-tile-in' style={stagger(i)}>
					<dt>
						<Icon name={ic} />
						{k}
					</dt>
					<dd className='num'>{v}</dd>
					<dd className='kpi__note'>{note}</dd>
				</div>
			))}
		</dl>
	)
}
