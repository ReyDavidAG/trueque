import { Link } from 'react-router'

import { Icon, type IconName } from '@/components/ui/icon'
import { ROUTES } from '@/constants/routes'
import type { CompanyStats } from '@/types/panelType'
import type { Product } from '@/types/productType'

import { isLowStock } from './statsUtils'

interface Item {
	key: string
	icon: IconName
	tone: 'warn' | 'bad' | 'info'
	text: string
	detail?: string
	to: string
	action: string
}

export function AttentionList({
	stats,
	products,
}: {
	stats: CompanyStats
	products: Product[]
}) {
	const items: Item[] = []
	for (const p of products) {
		if (p.status === 'live' && p.stockLeft === 0)
			items.push({
				key: `out-${p.id}`,
				icon: 'box',
				tone: 'bad',
				text: `${p.name} está agotado`,
				detail: 'Ya no aparece como disponible en la tienda.',
				to: ROUTES.editProduct(p.id),
				action: 'Reponer',
			})
		else if (p.status === 'live' && isLowStock(p))
			items.push({
				key: `low-${p.id}`,
				icon: 'box',
				tone: 'warn',
				text: `${p.stockLeft === 1 ? 'Queda 1' : `Quedan ${p.stockLeft}`} de ${p.name}`,
				to: ROUTES.editProduct(p.id),
				action: 'Ajustar',
			})
		if (p.status === 'rejected')
			items.push({
				key: `rej-${p.id}`,
				icon: 'info',
				tone: 'bad',
				text: `RH rechazó ${p.name}`,
				detail: p.reviewNote ?? undefined,
				to: ROUTES.editProduct(p.id),
				action: 'Corregir',
			})
		if (p.status === 'pending')
			items.push({
				key: `pen-${p.id}`,
				icon: 'clock',
				tone: 'info',
				text: `${p.name} espera la revisión de RH`,
				to: `${ROUTES.panel}?vista=productos&estado=pending`,
				action: 'Ver',
			})
		if (p.status === 'paused')
			items.push({
				key: `pau-${p.id}`,
				icon: 'pause',
				tone: 'info',
				text: `${p.name} está pausado`,
				to: `${ROUTES.panel}?vista=productos&estado=paused`,
				action: 'Ver',
			})
	}
	if (stats.coupons.expiringSoon)
		items.unshift({
			key: 'soon',
			icon: 'ticket',
			tone: 'warn',
			text: `${stats.coupons.expiringSoon} ${stats.coupons.expiringSoon === 1 ? 'cupón vence' : 'cupones vencen'} en 7 días o menos`,
			detail: 'Si la gente pasa por su producto, canjéalo a tiempo.',
			to: ROUTES.redeem,
			action: 'Canjear',
		})

	return (
		<section className='dash-card attention' aria-labelledby='attention-title'>
			<header>
				<h2 className='h4' id='attention-title'>
					Para atender
				</h2>
				{items.length > 0 && (
					<span className='attention__n num'>{items.length}</span>
				)}
			</header>
			{items.length ? (
				<ul className='attention__list' role='list'>
					{items.slice(0, 6).map(i => (
						<li key={i.key} className={`is-${i.tone}`}>
							<Icon name={i.icon} />
							<span>
								<b>{i.text}</b>
								{i.detail && <small>{i.detail}</small>}
							</span>
							<Link className='btn btn--sm btn--ghost' to={i.to}>
								{i.action}
							</Link>
						</li>
					))}
				</ul>
			) : (
				<p className='attention__ok'>
					<Icon name='check' />
					Todo en orden: nada pendiente por ahora.
				</p>
			)}
		</section>
	)
}
