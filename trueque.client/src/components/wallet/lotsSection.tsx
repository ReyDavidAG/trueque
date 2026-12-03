import { Coin } from '@/components/ui/art'
import { Icon } from '@/components/ui/icon'
import type { Lot } from '@/types/walletType'
import { cn } from '@/utils/cn'
import { daysUntil, shortDate } from '@/utils/dates'
import { stagger } from '@/utils/stagger'

const SOON_DAYS = 60

export function LotsList({ lots }: { lots: Lot[] }) {
	return (
		<ol className='lots' role='list'>
			{lots.map((l, i) => (
				<li key={l.id} className='lot animate-row-in' style={stagger(i)}>
					<span className='lot__beans' aria-hidden='true'>
						<Coin />
					</span>
					<span className='lot__n num'>{l.remaining}</span>
					<span className='lot__src'>
						{l.sourceRef}
						<small>Ganado el {shortDate(l.createdAt)}</small>
					</span>
					<span
						className={cn(
							'lot__exp',
							daysUntil(l.expiresOn) <= SOON_DAYS && 'is-soon'
						)}>
						<Icon name='clock' />
						{shortDate(l.expiresOn)}
					</span>
				</li>
			))}
		</ol>
	)
}
