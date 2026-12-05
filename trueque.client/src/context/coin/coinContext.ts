import { createContext, useContext } from 'react'

import {
	COIN_BY_ID,
	type CoinId,
	type CoinInfo,
	DEFAULT_COIN,
} from '@/constants/coins'

export interface CoinContextValue {
	coin: CoinInfo
	companyCoin: CoinId
	override: CoinId | null
	choose: (next: CoinId | null) => void
}

export const CoinContext = createContext<CoinContextValue | null>(null)

const FALLBACK: CoinContextValue = {
	coin: COIN_BY_ID.get(DEFAULT_COIN)!,
	companyCoin: DEFAULT_COIN,
	override: null,
	choose: () => {},
}

export const useCoinState = () => useContext(CoinContext) ?? FALLBACK

export const useCoin = () => useCoinState().coin
