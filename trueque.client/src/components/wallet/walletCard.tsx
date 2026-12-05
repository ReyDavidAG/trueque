import { Coin } from '@/components/ui/art'
import { CountUp } from '@/components/ui/countUp'
import { cn } from '@/utils/cn'
import { coinWord } from '@/utils/coin'

interface Props {
	balance: number
	earned: number
	spent: number
	expiringSoon: number
	inline?: boolean
}

export function WalletCard({
	balance,
	earned,
	spent,
	expiringSoon,
	inline = false,
}: Props) {
	return (
		<section
			className={cn('wallet', inline && 'wallet--inline')}
			aria-label='Tu saldo'>
			<div className='wallet__coins' aria-hidden='true'>
				<Coin className='wallet__coin is-back' />
				<Coin className='wallet__coin' />
			</div>
			<p className='wallet__n'>
				<span className='num'>
					<CountUp to={balance} />
				</span>
				<span>{coinWord(balance)}</span>
			</p>
			<dl className='wallet__stats'>
				<div>
					<dt>Ganadas</dt>
					<dd className='num'>{earned}</dd>
				</div>
				<div>
					<dt>Cambiadas</dt>
					<dd className='num'>{spent}</dd>
				</div>
				<div className={cn(expiringSoon > 0 && 'is-soon')}>
					<dt>Vencen pronto</dt>
					<dd className='num'>{expiringSoon}</dd>
				</div>
			</dl>
		</section>
	)
}
