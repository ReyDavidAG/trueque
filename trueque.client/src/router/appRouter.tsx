import { lazy } from 'react'
import { createBrowserRouter, Navigate } from 'react-router'

import { ROUTES } from '@/constants/routes'
import AuthGuard from '@/layouts/auth/authGuard'
import GiftsGuard from '@/layouts/auth/giftsGuard'
import RoleGuard from '@/layouts/auth/roleGuard'
import NotFoundPage from '@/pages/core/not_found/notFoundPage'
import RouteErrorPage from '@/pages/core/route_error/routeErrorPage'

const SignInPage = lazy(() => import('@/pages/auth/sign_in/signInPage'))
const ProtectedLayout = lazy(
	() => import('@/layouts/protected/protectedLayout')
)
const MarketPage = lazy(() => import('@/pages/market/list/marketPage'))
const ProductDetailPage = lazy(
	() => import('@/pages/products/detail/productDetailPage')
)
const TradeReviewPage = lazy(
	() => import('@/pages/trade/review/tradeReviewPage')
)
const TradeReceiptPage = lazy(
	() => import('@/pages/trade/receipt/tradeReceiptPage')
)
const ProfilePage = lazy(() => import('@/pages/profile/profilePage'))
const EarnPage = lazy(() => import('@/pages/earn/earnPage'))
const PanelPage = lazy(() => import('@/pages/panel/panelPage'))
const ProductFormPage = lazy(
	() => import('@/pages/panel/product_form/productFormPage')
)
const RedeemPage = lazy(() => import('@/pages/redeem/redeemPage'))
const DashboardPage = lazy(() => import('@/pages/dashboard/dashboardPage'))
const SettingsPage = lazy(() => import('@/pages/settings/settingsPage'))
const GiftsPage = lazy(() => import('@/pages/gifts/list/giftsPage'))
const GiftFormPage = lazy(() => import('@/pages/gifts/form/giftFormPage'))
const GiftDetailPage = lazy(() => import('@/pages/gifts/detail/giftDetailPage'))

const router = createBrowserRouter([
	{
		path: '/sign-in',
		element: <SignInPage />,
		errorElement: <RouteErrorPage />,
	},
	{
		element: <AuthGuard />,
		errorElement: <RouteErrorPage />,
		children: [
			{
				element: <ProtectedLayout />,
				children: [
					{ index: true, element: <MarketPage /> },
					{ path: '/products/:id', element: <ProductDetailPage /> },
					{ path: '/trade/:id', element: <TradeReviewPage /> },
					{ path: '/trades/:folio', element: <TradeReceiptPage /> },
					{ path: ROUTES.profile, element: <ProfilePage /> },
					{
						path: '/wallet',
						element: <Navigate to={ROUTES.wallet} replace />,
					},
					{
						path: '/coupons',
						element: <Navigate to={ROUTES.coupons} replace />,
					},
					{ path: '/earn', element: <EarnPage /> },
					{
						element: <RoleGuard roles={['company', 'hr']} />,
						children: [{ path: '/panel', element: <PanelPage /> }],
					},
					{
						element: <RoleGuard roles={['company']} />,
						children: [
							{ path: '/panel/new', element: <ProductFormPage /> },
							{ path: '/panel/edit/:id', element: <ProductFormPage /> },
							{ path: '/redeem', element: <RedeemPage /> },
						],
					},
					{
						element: <RoleGuard roles={['hr']} />,
						children: [
							{ path: '/dashboard', element: <DashboardPage /> },
							{ path: '/settings', element: <SettingsPage /> },
						],
					},
					{
						element: <GiftsGuard build />,
						children: [
							{ path: '/gifts/new', element: <GiftFormPage /> },
							{ path: '/gifts/edit/:id', element: <GiftFormPage /> },
						],
					},
					{
						element: <GiftsGuard />,
						children: [
							{ path: '/gifts', element: <GiftsPage /> },
							{ path: '/gifts/:id', element: <GiftDetailPage /> },
						],
					},
					{ path: '*', element: <NotFoundPage /> },
				],
			},
		],
	},
])

export default router
