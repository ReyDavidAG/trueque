import type { CompanyStats } from '@/types/panelType'

import { fmt, monthLabel } from './statsUtils'

export function TradesChart({ months }: { months: CompanyStats['months'] }) {
	const max = Math.max(1, ...months.map(m => m.trades))
	const total = months.reduce((t, m) => t + m.trades, 0)
	return (
		<section className='dash-card trades' aria-labelledby='trades-title'>
			<header>
				<h2 className='h4' id='trades-title'>
					Trueques por mes
				</h2>
				<span className='muted small'>{fmt(total)} en 6 meses</span>
			</header>
			{months.length ? (
				<ol className='trades__bars' role='list'>
					{months.map(m => (
						<li
							key={m.month}
							title={`${monthLabel(m.month)}: ${m.trades} trueques, ${m.yemas} yemas`}>
							<b className='num'>{m.trades}</b>
							<span className='trades__track'>
								<span
									className='trades__fill'
									style={{ height: `${(m.trades / max) * 100}%` }}
								/>
							</span>
							<small>{monthLabel(m.month)}</small>
						</li>
					))}
				</ol>
			) : (
				<p className='muted small'>Todavía no hay datos.</p>
			)}
		</section>
	)
}
