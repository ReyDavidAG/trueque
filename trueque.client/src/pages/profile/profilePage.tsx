import { type ReactNode, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { ProfileCard } from '@/components/profile/profileCard'
import { ProfileCoupons } from '@/components/profile/profileCoupons'
import { ProfileLots } from '@/components/profile/profileLots'
import { ProfileWallet } from '@/components/profile/profileWallet'
import { Icon, type IconName } from '@/components/ui/icon'
import { ROUTES } from '@/constants/routes'
import { useCoupons } from '@/hooks/wallet/useWallet'
import { useWalletPage } from '@/hooks/wallet/useWalletPage'
import { cn } from '@/utils/cn'
import { prefersReducedMotion } from '@/utils/reducedMotion'

type Block = 'cupones' | 'vencen' | 'movimientos'

const ANCHOR: Record<string, Block> = {
	monedas: 'movimientos',
	movimientos: 'movimientos',
	vencen: 'vencen',
	cupones: 'cupones',
}

const HOLD_MS = 900

const blockId = (b: Block) => `perfil-${b}`

const jump = (b: Block, smooth = true) =>
	document.getElementById(blockId(b))?.scrollIntoView({
		block: 'start',
		behavior: smooth && !prefersReducedMotion() ? 'smooth' : 'auto',
	})

function ProfileBlock({
	id,
	icon,
	title,
	badge,
	className,
	pinned = false,
	children,
}: {
	id: Block
	icon: IconName
	title: string
	badge?: string
	className: string
	pinned?: boolean
	children: ReactNode
}) {
	const content = (
		<>
			<header className='profile-block__head'>
				<span className='profile-block__icon' aria-hidden='true'>
					<Icon name={icon} />
				</span>
				<h2 className='h3' id={`${blockId(id)}-title`}>
					{title}
				</h2>
				{badge && <span className='profile-badge'>{badge}</span>}
			</header>
			{children}
		</>
	)
	return (
		<section
			id={blockId(id)}
			className={cn('profile-block', className)}
			aria-labelledby={`${blockId(id)}-title`}>
			{pinned ? <div className='profile-block__pin'>{content}</div> : content}
		</section>
	)
}

export default function ProfilePage() {
	const [params] = useSearchParams()
	const wallet = useWalletPage()
	const coupons = useCoupons()
	const [active, setActive] = useState<Block>(
		() => ANCHOR[params.get('vista') ?? ''] ?? 'cupones'
	)
	const landed = useRef(false)
	const hold = useRef(0)
	const valid = (coupons.data ?? []).filter(c => c.state === 'valid').length
	const ready = !coupons.isLoading && !wallet.movesLoading

	const jumps: [Block, string, IconName, string][] = [
		['cupones', 'Cupones', 'ticket', String(valid)],
		['vencen', 'Vencen', 'clock', String(wallet.expiringSoon)],
		['movimientos', 'Movimientos', 'coins', String(wallet.list.length)],
	]

	useEffect(() => {
		const asked = ANCHOR[params.get('vista') ?? '']
		if (!ready || landed.current || !asked) return
		landed.current = true
		hold.current = performance.now() + HOLD_MS
		requestAnimationFrame(() => jump(asked, false))
	}, [ready, params])

	useEffect(() => {
		const seen = new Map<Block, number>()
		const io = new IntersectionObserver(
			entries => {
				for (const e of entries)
					seen.set(
						e.target.id.replace('perfil-', '') as Block,
						e.intersectionRatio
					)
				if (performance.now() < hold.current) return
				const byPlace = [...seen.entries()]
					.filter(([, ratio]) => ratio > 0)
					.map(([b, ratio]) => {
						const r = document
							.getElementById(blockId(b))
							?.getBoundingClientRect()
						return { b, ratio, y: r?.top ?? 0, x: r?.left ?? 0 }
					})
					.sort((a, z) => a.y - z.y || a.x - z.x)
				const pick =
					byPlace.find(p => p.ratio >= 0.5) ??
					[...byPlace].sort((a, z) => z.ratio - a.ratio)[0]
				if (pick) setActive(pick.b)
			},
			{ threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-64px 0px 0px 0px' }
		)
		for (const b of ['cupones', 'vencen', 'movimientos'] as const) {
			const el = document.getElementById(blockId(b))
			if (el) io.observe(el)
		}
		return () => io.disconnect()
	}, [])

	return (
		<div className='wrap profile-page wallet-page'>
			<ProfileCard />
			<nav className='profile-jump' aria-label='Ir a una sección'>
				{jumps.map(([id, label, icon, n]) => (
					<a
						key={id}
						href={`#${blockId(id)}`}
						className={cn('profile-jump__link', active === id && 'is-active')}
						aria-current={active === id ? 'true' : undefined}
						onClick={e => {
							e.preventDefault()
							hold.current = performance.now() + HOLD_MS
							setActive(id)
							jump(id)
						}}>
						<Icon name={icon} />
						{label}
						<span className='profile-badge'>{n}</span>
					</a>
				))}
			</nav>
			<div className='profile-board'>
				<ProfileBlock
					id='cupones'
					icon='ticket'
					title='Mis cupones'
					badge={`${valid} ${valid === 1 ? 'vigente' : 'vigentes'}`}
					className='profile-block--coupons'>
					<ProfileCoupons />
				</ProfileBlock>
				<ProfileBlock
					id='vencen'
					icon='clock'
					title='Cuándo vencen'
					badge={`${wallet.expiringSoon} pronto`}
					className='profile-block--lots'
					pinned>
					<ProfileLots />
				</ProfileBlock>
				<ProfileBlock
					id='movimientos'
					icon='coins'
					title='Movimientos'
					className='profile-block--moves'>
					<ProfileWallet />
				</ProfileBlock>
			</div>
			<div className='btn-row profile-page__actions'>
				<Link className='btn btn--ghost' to={ROUTES.earn}>
					Cómo gano más
				</Link>
				<Link className='btn btn--grana' to={ROUTES.market}>
					Ir a la tienda
				</Link>
			</div>
		</div>
	)
}
