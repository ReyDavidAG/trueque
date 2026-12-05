import { Coin } from '@/components/ui/art'
import { Icon } from '@/components/ui/icon'
import { COIN_BY_ID, COINS } from '@/constants/coins'
import { useCoinState } from '@/context/coin/coinContext'
import { cn } from '@/utils/cn'

export function CoinOptions() {
	const { coin, companyCoin, override, choose } = useCoinState()
	const own = COIN_BY_ID.get(companyCoin)!
	return (
		<details className='coin-pick'>
			<summary className='menu-item coin-pick__head'>
				<Coin coin={coin.id} />
				<span className='coin-pick__now'>
					Moneda: {coin.label}
					<small>{override ? 'Vista previa' : 'La de tu empresa'}</small>
				</span>
				<Icon name='chevronDown' className='coin-pick__chev' />
			</summary>
			<fieldset className='coin-pick__body'>
				<legend className='sr-only'>Moneda · vista previa</legend>
				<label className={cn('coin-pick__auto', !override && 'is-on')}>
					<input
						type='radio'
						name='coin-pick'
						checked={!override}
						onChange={() => choose(null)}
					/>
					<Coin coin={own.id} />
					<span>
						Según mi empresa
						<small>{own.label}</small>
					</span>
				</label>
				<div className='coin-pick__grid'>
					{COINS.map(c => (
						<label
							key={c.id}
							className={cn('coin-pick__opt', override === c.id && 'is-on')}
							title={c.brand}>
							<input
								type='radio'
								name='coin-pick'
								checked={override === c.id}
								onChange={() => choose(c.id)}
							/>
							<Coin coin={c.id} />
							<span>{c.label}</span>
						</label>
					))}
				</div>
			</fieldset>
		</details>
	)
}
