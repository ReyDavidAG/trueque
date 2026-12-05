import { localGrantRepository } from '../local/localGrants'
import {
	localConfigRepository,
	localDashboardRepository,
	localNotificationRepository,
	localPanelRepository,
	localProductRepository,
	localSessionRepository,
	localTradeRepository,
	localWalletRepository,
} from '../local/localRepositories'

import { configRepository } from './configRepository'
import { dashboardRepository } from './dashboardRepository'
import { grantRepository } from './grantRepository'
import { notificationRepository } from './notificationRepository'
import { panelRepository } from './panelRepository'
import { productRepository } from './productRepository'
import { sessionRepository } from './sessionRepository'
import { tradeRepository } from './tradeRepository'
import { walletRepository } from './walletRepository'

export const LOCAL_DATA = import.meta.env.VITE_DATA === 'local'

export const services = LOCAL_DATA
	? {
			session: localSessionRepository,
			products: localProductRepository,
			wallet: localWalletRepository,
			trades: localTradeRepository,
			panel: localPanelRepository,
			config: localConfigRepository,
			notifications: localNotificationRepository,
			dashboard: localDashboardRepository,
			grants: localGrantRepository,
		}
	: {
			session: sessionRepository,
			products: productRepository,
			wallet: walletRepository,
			trades: tradeRepository,
			panel: panelRepository,
			config: configRepository,
			notifications: notificationRepository,
			dashboard: dashboardRepository,
			grants: grantRepository,
		}
