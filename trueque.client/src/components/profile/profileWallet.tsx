import { EmptyState, ErrorState } from '@/components/ui/stateViews'
import { MovesList } from '@/components/wallet/movesList'
import { useWalletPage } from '@/hooks/wallet/useWalletPage'
import { coinFirst } from '@/utils/coin'

export function ProfileWallet() {
	const wallet = useWalletPage()
	const { list } = wallet

	if (wallet.movesError)
		return (
			<ErrorState
				message={wallet.movesError.message}
				onRetry={wallet.retryMoves}
			/>
		)

	if (list.length) return <MovesList moves={list} />

	return wallet.movesLoading ? null : (
		<EmptyState
			title='Todavía no hay movimientos'
			body={`Manda tu primera idea y aquí aparece tu ${coinFirst()}.`}
		/>
	)
}
