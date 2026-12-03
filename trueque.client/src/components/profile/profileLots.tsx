import { EmptyState } from '@/components/ui/stateViews'
import { LotsList } from '@/components/wallet/lotsSection'
import { useConfig } from '@/hooks/config/useConfig'
import { useLots } from '@/hooks/wallet/useWallet'
import { coinAgree, coinWord } from '@/utils/coin'
import { daysUntil } from '@/utils/dates'

export function ProfileLots() {
	const lots = useLots()
	const { data: config } = useConfig()
	const months = config?.lotMonths ?? 12
	const live = (lots.data ?? []).filter(
		l => l.remaining > 0 && daysUntil(l.expiresOn) >= 0
	)

	if (!lots.isLoading && !live.length)
		return (
			<EmptyState
				title={`No tienes ${coinWord()} por vencer`}
				body={`Cuando ganes, aquí verás cuánto tiempo te queda para ${coinAgree('usarlas')}.`}
			/>
		)

	return (
		<>
			<p className='muted small profile-block__note'>
				Duran {months} meses. Al canjear se usan primero {coinAgree('las')} más{' '}
				{coinAgree('viejas')}.
			</p>
			<LotsList lots={live} />
		</>
	)
}
