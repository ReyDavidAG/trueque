import { Suspense } from 'react'
import { RouterProvider } from 'react-router'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'sonner'

import { CoinProvider } from '@/context/coin/coinProvider'
import { SessionProvider } from '@/context/session/sessionContext'
import LoadingPage from '@/pages/core/loading/loadingPage'
import { queryClient } from '@/services/api/queryClient'
import { installTabFace } from '@/utils/tabFace'

import router from './router/appRouter'

const removeTabFace = installTabFace(
	fn => router.subscribe(state => fn(state.location.pathname)),
	router.state.location.pathname
)
import.meta.hot?.dispose(removeTabFace)

const App = () => (
	<QueryClientProvider client={queryClient}>
		<SessionProvider>
			<CoinProvider>
				<Suspense fallback={<LoadingPage />}>
					<RouterProvider router={router} />
				</Suspense>
			</CoinProvider>
			<Toaster position='bottom-center' />
		</SessionProvider>
	</QueryClientProvider>
)

export default App
