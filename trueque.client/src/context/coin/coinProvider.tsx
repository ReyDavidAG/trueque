import { type ReactNode, useEffect, useMemo, useState } from 'react'

import {
	COIN_BY_ID,
	COIN_KEY,
	type CoinId,
	companyCoin,
	isCoinId,
} from '@/constants/coins'
import { useSession } from '@/hooks/auth/useSession'
import { setCurrentCoin } from '@/utils/coin'
import { pageTitle } from '@/utils/tabFace'

import { CoinContext, type CoinContextValue } from './coinContext'

function storedCoin(): CoinId | null {
	try {
		const saved = localStorage.getItem(COIN_KEY)
		return isCoinId(saved) ? saved : null
	} catch {
		return null
	}
}

function saveCoin(id: CoinId | null) {
	try {
		if (id) localStorage.setItem(COIN_KEY, id)
		else localStorage.removeItem(COIN_KEY)
	} catch {
		return
	}
}

export function CoinProvider({ children }: { children: ReactNode }) {
	const { session } = useSession()
	const [override, setOverride] = useState<CoinId | null>(storedCoin)
	const own = companyCoin(
		session?.person.companyId,
		session?.person.companyCode
	)
	const id = override ?? own
	setCurrentCoin(id)

	useEffect(() => {
		document.title = pageTitle(location.pathname)
	}, [id])

	const value = useMemo<CoinContextValue>(
		() => ({
			coin: COIN_BY_ID.get(id)!,
			companyCoin: own,
			override,
			choose: next => {
				saveCoin(next)
				setOverride(next)
			},
		}),
		[id, own, override]
	)

	return <CoinContext.Provider value={value}>{children}</CoinContext.Provider>
}
