import { Link } from 'react-router'

import { Coin } from '@/components/ui/art'
import { Icon, type IconName } from '@/components/ui/icon'
import { ROUTES } from '@/constants/routes'
import { useConfig } from '@/hooks/config/useConfig'
import { useLiveProducts } from '@/hooks/market/useMarket'
import { cacaos, formatMoney } from '@/utils/cacaos'
import {
	capitalize,
	coinA,
	coinAgree,
	coinIntro,
	coinThe,
	coinWord,
} from '@/utils/coin'
import { stagger } from '@/utils/stagger'

const facts = (value: number, months: number): [IconName, string, string][] => [
	[
		'coins',
		`≈ ${formatMoney(value)}`,
		`Es lo que vale ${coinA()} al ${coinAgree('cambiarla')} en la tienda.`,
	],
	[
		'clock',
		`${months} meses`,
		`Cada ${coinWord(1)} dura eso desde el día que ${coinAgree('la')} ganas; ${coinAgree('las')} más ${coinAgree('viejas')} se usan primero.`,
	],
	[
		'spark',
		'Con tus ideas',
		'Ganas cuando tu idea pasa a revisión, llega a la feria o se implementa.',
	],
	[
		'store',
		'En la tienda',
		`${coinAgree('Las')} cambias por productos de las empresas del grupo y te llevas un cupón.`,
	],
]

const fair = (): [IconName, string, string][] => [
	[
		'users',
		'Lo grande lo decide una persona',
		`${capitalize(coinThe())} grandes llegan cuando el comité selecciona o se implementa una idea, no por mandar muchas.`,
	],
	['shield', 'Topes al mes', 'Mandar diez ideas iguales no paga diez veces.'],
	[
		'building',
		'Paga quien ofrece',
		'Cada empresa cubre, con su presupuesto, lo que su anaquel entrega. Nadie paga premios de otra.',
	],
	[
		'scale',
		'Precios parejos',
		'RH revisa que un mismo producto cueste igual en todas las empresas.',
	],
]

const MONTHLY = 15

export default function EarnPage() {
	const { data: config } = useConfig()
	const cacaoValue = config?.cacaoValue ?? 5
	const months = config?.lotMonths ?? 12
	const { live } = useLiveProducts()
	const examples = [...live]
		.sort((a, b) => a.price - b.price)
		.filter(
			(_, i, a) =>
				i === 0 || i === Math.floor(a.length / 2) || i === a.length - 1
		)

	return (
		<div className='wrap'>
			<div className='earn-top'>
				<header className='page-head earn-head'>
					<h1 className='h1'>Cómo gano {coinWord()}</h1>
					<p className='lede'>{coinIntro()}</p>
				</header>
				<aside className='idea-strip' aria-labelledby='idea-title'>
					<div className='idea-strip__head'>
						<span className='idea-strip__coin' aria-hidden='true'>
							<Coin />
						</span>
						<h2 className='idea-strip__title' id='idea-title'>
							Para darte una idea
						</h2>
						<p className='idea-strip__sum'>
							1 idea al mes ≈ <b>{cacaos(MONTHLY)}</b> (≈{' '}
							{formatMoney(MONTHLY * cacaoValue)})
						</p>
					</div>
					<ul className='idea-strip__list' role='list'>
						{examples.map(p => {
							const n = Math.max(1, Math.round(p.price / MONTHLY))
							return (
								<li key={p.id}>
									<b className='idea-strip__n'>
										{n} <small>{n === 1 ? 'mes' : 'meses'}</small>
									</b>
									<span className='idea-strip__name'>{p.name}</span>
								</li>
							)
						})}
					</ul>
					<Link className='idea-strip__link' to={ROUTES.market}>
						Ver la tiendita
						<Icon name='arrowRight' />
					</Link>
				</aside>
			</div>
			<section className='coin-guide' aria-labelledby='fair-title'>
				<header className='coin-guide__head'>
					<span className='coin-guide__coin' aria-hidden='true'>
						<Coin />
					</span>
					<div>
						<p className='kicker'>Conoce tu moneda</p>
						<h2 className='h2' id='fair-title'>
							Para que sea parejo
						</h2>
						<p className='coin-guide__lede'>
							Todo lo que hay que saber de {coinThe()}: cuánto valen, cuánto
							duran, cómo se ganan y en qué se usan.
						</p>
					</div>
				</header>
				<dl className='coin-guide__facts'>
					{facts(cacaoValue, months).map(([icon, value, text], i) => (
						<div key={icon} className='coin-fact' style={stagger(i)}>
							<dt>
								<Icon name={icon} />
								{value}
							</dt>
							<dd>{text}</dd>
						</div>
					))}
				</dl>
				<h3 className='coin-guide__sub'>Las reglas del juego</h3>
				<ul className='coin-guide__rules' role='list'>
					{fair().map(([icon, title, text], i) => (
						<li key={title} className='coin-rule' style={stagger(i + 4)}>
							<span className='coin-rule__icon'>
								<Icon name={icon} />
							</span>
							<span>
								<b>{title}</b>
								{text}
							</span>
						</li>
					))}
				</ul>
			</section>
		</div>
	)
}
