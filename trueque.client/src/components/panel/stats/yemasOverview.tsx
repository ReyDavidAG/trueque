import type { KeyboardEvent } from 'react'
import { useSearchParams } from 'react-router'

import { BarList } from '@/components/dashboard/barList'
import { Icon, type IconName } from '@/components/ui/icon'
import { COIN_BY_ID, type CoinInfo, companyCoin } from '@/constants/coins'
import { useCacaoValue } from '@/hooks/config/useConfig'
import { useCompanyMap } from '@/hooks/market/useMarket'
import { useTabThumb } from '@/hooks/ui/useTabThumb'
import type { CompanyStats, YemasBlock } from '@/types/panelType'
import { formatMoney } from '@/utils/cacaos'
import { cn } from '@/utils/cn'
import { capitalize, coinWord, currentCoin } from '@/utils/coin'

import { fmt, pct } from './statsUtils'

const GENERAL = 'general'

export function YemasOverview({
	yemas,
	byCompany,
}: {
	yemas: YemasBlock
	byCompany: CompanyStats['yemasByCompany']
}) {
	const companies = useCompanyMap()
	const [params, setParams] = useSearchParams()
	const tabs = [
		{ id: GENERAL, label: 'General', yemas },
		...byCompany.map(c => ({
			id: c.companyId,
			label: companies.get(c.companyId)?.name ?? c.companyId,
			yemas: c.yemas,
		})),
	]
	const current = tabs.find(t => t.id === params.get('yemas')) ?? tabs[0]
	const isGeneral = current.id === GENERAL
	const list = useTabThumb<HTMLDivElement>(current.id)
	const coin = isGeneral
		? currentCoin()
		: (COIN_BY_ID.get(companyCoin(current.id)) ?? currentCoin())

	const select = (id: string) =>
		setParams(
			p => {
				if (id === GENERAL) p.delete('yemas')
				else p.set('yemas', id)
				return p
			},
			{ preventScrollReset: true }
		)

	const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
		const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]
		if (!step) return
		e.preventDefault()
		const i = tabs.indexOf(current)
		const next = tabs[(i + step + tabs.length) % tabs.length]
		select(next.id)
		document.getElementById(`yemas-tab-${next.id}`)?.focus()
	}

	return (
		<section className='yemas-overview' aria-labelledby='yemas-title'>
			<header className='section__head'>
				<h2 className='h3' id='yemas-title'>
					{isGeneral
						? `${capitalize(coin.many)} en el grupo`
						: `${capitalize(coin.many)} en ${current.label}`}
				</h2>
				<p className='muted'>
					{isGeneral
						? 'Cuánto hay repartido entre la gente: es lo que puede llegar a tu anaquel.'
						: `Lo que tiene la gente de ${current.label}, por área y por saldo.`}
				</p>
			</header>
			{tabs.length > 1 && (
				<div
					ref={list}
					className='ytabs'
					role='tablist'
					aria-label={`Ver ${coinWord()} de`}
					onKeyDown={onKey}>
					<span className='ytabs__thumb' aria-hidden='true' />
					{tabs.map(t => (
						<button
							key={t.id}
							id={`yemas-tab-${t.id}`}
							type='button'
							role='tab'
							className='ytabs__tab'
							aria-selected={t.id === current.id}
							aria-controls='yemas-view'
							tabIndex={t.id === current.id ? 0 : -1}
							onClick={() => select(t.id)}>
							{t.label}
						</button>
					))}
				</div>
			)}
			<div
				key={current.id}
				id='yemas-view'
				role={tabs.length > 1 ? 'tabpanel' : undefined}
				aria-labelledby={
					tabs.length > 1 ? `yemas-tab-${current.id}` : undefined
				}
				className='yemas-overview__body'>
				<YemasBody yemas={current.yemas} general={isGeneral} coin={coin} />
			</div>
		</section>
	)
}

function YemasBody({
	yemas: y,
	general,
	coin,
}: {
	yemas: YemasBlock
	general: boolean
	coin: CoinInfo
}) {
	const value = useCacaoValue()
	const companies = useCompanyMap()
	const figures: [IconName, string, string, string][] = [
		[
			'coins',
			'En circulación',
			fmt(y.outstanding),
			`≈ ${formatMoney(y.outstanding * value)} por canjear`,
		],
		[
			'users',
			`Personas con ${coin.many}`,
			`${fmt(y.holders)} de ${fmt(y.totalPeople)}`,
			`${pct(y.holders, y.totalPeople)}% ${general ? 'del grupo' : 'de la empresa'}`,
		],
		['spark', 'Promedio por persona', fmt(y.average), 'Entre quienes tienen'],
		['clock', 'Vencen en 60 días', fmt(y.expiring60d), 'Si nadie las cambia'],
	]
	return (
		<>
			<dl className='yemas-overview__figures'>
				{figures.map(([ic, k, v, note]) => (
					<div key={k}>
						<dt>
							<Icon name={ic} />
							{k}
						</dt>
						<dd className='num'>{v}</dd>
						<dd className='yemas-overview__note'>{note}</dd>
					</div>
				))}
			</dl>
			<div className={cn('yemas-overview__grid', !general && 'is-two')}>
				<BarList
					title='Por área'
					rows={y.byArea.slice(0, 8).map(a => ({
						key: a.area,
						label: a.area,
						sub: `${fmt(a.holders)} de ${fmt(a.people)} con ${coin.many}`,
						value: a.yemas,
						display: fmt(a.yemas),
					}))}
				/>
				{general && (
					<BarList
						title='Por empresa'
						tone='alt'
						rows={y.byCompany.map(c => ({
							key: c.companyId,
							label: companies.get(c.companyId)?.name ?? c.companyId,
							sub: `${fmt(c.people)} personas`,
							value: c.yemas,
							display: fmt(c.yemas),
						}))}
					/>
				)}
				<BarList
					title='Cuántas tiene cada quien'
					tone='warm'
					rows={y.buckets.map(b => ({
						key: b.label,
						label: b.label,
						value: b.people,
						display: `${fmt(b.people)} pers.`,
					}))}
				/>
			</div>
		</>
	)
}
