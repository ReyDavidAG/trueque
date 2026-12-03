import { Suspense, useMemo } from 'react'
import { ScrollRestoration } from 'react-router'

import { navItems } from '@/components/layout/navItems'
import { RouteFade } from '@/components/layout/routeFade'
import { TabBar } from '@/components/layout/tabBar'
import { TopBar } from '@/components/layout/topBar'
import { useCoin } from '@/context/coin/coinContext'
import { useRequiredSession } from '@/hooks/auth/useSession'
import LoadingPage from '@/pages/core/loading/loadingPage'

export default function ProtectedLayout() {
	const session = useRequiredSession()
	const coin = useCoin()
	const canApprove = Boolean(session.canApproveGrants)
	const items = useMemo(
		() => navItems(session.role, canApprove),
		[session.role, canApprove]
	)

	return (
		<>
			<a className='skip-link' href='#main'>
				Saltar al contenido
			</a>
			<TopBar items={items} />
			<main id='main' className='page' tabIndex={-1}>
				<Suspense key={coin.id} fallback={<LoadingPage />}>
					<RouteFade />
				</Suspense>
			</main>
			<TabBar items={items} />
			<ScrollRestoration />
		</>
	)
}
