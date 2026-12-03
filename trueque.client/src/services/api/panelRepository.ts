import type {
	Budget,
	Company,
	CompanyStats,
	PriceReview,
} from '@/types/panelType'

import { supabase, toMessage, trueque } from '../supabase/supabaseClient'

import { dashboardRepository } from './dashboardRepository'
import { productRepository } from './productRepository'

export interface PanelRepository {
	budgets(): Promise<Budget[]>
	reviews(): Promise<PriceReview[]>
	companies(): Promise<Company[]>
	reviewPrice(
		productId: string,
		decision: PriceReview['decision'],
		finalPrice: number | null,
		note: string | null
	): Promise<void>
	companyStats(companyId: string): Promise<CompanyStats>
}

export const panelRepository: PanelRepository = {
	async budgets() {
		const { data, error } = await trueque
			.from('budget_usage')
			.select('*')
			.order('period', { ascending: false })
			.returns<
				{
					company_id: string
					period: number
					assigned: number
					redeemed: number
					committed: number
					available: number
				}[]
			>()
		if (error) throw new Error(toMessage(error))
		return (data ?? []).map(b => ({
			companyId: b.company_id,
			period: b.period,
			assigned: Number(b.assigned),
			redeemed: Number(b.redeemed),
			committed: Number(b.committed),
			available: Number(b.available),
		}))
	},

	async reviews() {
		const { data, error } = await trueque
			.from('price_reviews')
			.select('product_id, decision, final_price, note, created_at')
			.order('created_at', { ascending: false })
			.returns<
				{
					product_id: string
					decision: PriceReview['decision']
					final_price: number | null
					note: string | null
					created_at: string
				}[]
			>()
		if (error) throw new Error(toMessage(error))
		return (data ?? []).map(r => ({
			productId: r.product_id,
			decision: r.decision,
			finalPrice: r.final_price,
			note: r.note,
			createdAt: r.created_at,
		}))
	},

	async companies() {
		const { data, error } = await supabase
			.from('companies')
			.select('id, code, name')
			.returns<Company[]>()
		if (error) throw new Error(toMessage(error))
		return data ?? []
	},

	async reviewPrice(productId, decision, finalPrice, note) {
		const { error } = await trueque.rpc('review_price', {
			p_product: productId,
			p_decision: decision,
			p_final_price: finalPrice,
			p_note: note,
		})
		if (error) throw new Error(toMessage(error))
	},
	async companyStats(companyId) {
		const [products, dash] = await Promise.all([
			productRepository.list(),
			dashboardRepository.load(),
		])
		const t = dash.totals
		return {
			products: products
				.filter(p => p.companyId === companyId)
				.map(p => ({
					productId: p.id,
					trades: 0,
					trades30d: 0,
					yemas: 0,
					used: 0,
					pending: 0,
					expired: 0,
					lastTradeAt: null,
					canAfford: 0,
				})),
			months: [],
			coupons: {
				pending: 0,
				pendingCost: 0,
				expiringSoon: 0,
				used: 0,
				expired: 0,
			},
			buyers: { total: 0, byArea: [] },
			yemas: {
				totalPeople: t.totalPeople,
				holders: t.activePeople,
				outstanding: t.outstanding,
				earned: t.earned,
				spent: t.spent,
				expiring60d: t.expiringThisMonth,
				average: t.activePeople
					? Math.round(t.outstanding / t.activePeople)
					: 0,
				byArea: dash.areas.map(a => ({
					area: a.area,
					people: a.people,
					holders: a.people,
					yemas: 0,
				})),
				byCompany: [],
				buckets: [],
			},
			yemasByCompany: [],
		}
	},
}
