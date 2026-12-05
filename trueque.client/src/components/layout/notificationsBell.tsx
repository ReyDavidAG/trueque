import { useState } from 'react'
import { Link } from 'react-router'
import * as Popover from '@radix-ui/react-popover'

import { Icon, type IconName } from '@/components/ui/icon'
import {
	useMarkAllRead,
	useNotifications,
} from '@/hooks/notifications/useNotifications'
import type { NotificationItem, NotificationKind } from '@/types/configType'
import { cn } from '@/utils/cn'
import { coinWord } from '@/utils/coin'
import { shortDate } from '@/utils/dates'

const ICON: Record<NotificationKind, IconName> = {
	earn: 'spark',
	expire: 'clock',
	coupon: 'ticket',
	review: 'scale',
	rejected: 'info',
	budget: 'coins',
	custodia: 'laptop',
	grant: 'gift',
}

const TONE: Record<NotificationKind, string> = {
	earn: 'maiz',
	expire: 'warn',
	coupon: 'anil',
	review: 'ok',
	rejected: 'bad',
	budget: 'tinta',
	custodia: 'tinta',
	grant: 'ok',
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE

function when(iso: string, now: number) {
	const gap = now - new Date(iso).getTime()
	if (gap < MINUTE) return 'Ahora'
	if (gap < HOUR) return `Hace ${Math.floor(gap / MINUTE)} min`
	if (gap < 24 * HOUR) return `Hace ${Math.floor(gap / HOUR)} h`
	return shortDate(iso)
}

function groups(items: NotificationItem[]) {
	const today = new Date().toDateString()
	const fresh = items.filter(
		n => new Date(n.createdAt).toDateString() === today
	)
	const older = items.filter(n => !fresh.includes(n))
	return [
		['Hoy', fresh],
		['Antes', older],
	].filter(([, list]) => list.length) as [string, NotificationItem[]][]
}

export function NotificationsBell() {
	const [open, setOpen] = useState(false)
	const [now, setNow] = useState(0)
	const { data = [] } = useNotifications()
	const markAll = useMarkAllRead()
	const unread = data.filter(n => !n.read).length

	const toggle = (next: boolean) => {
		setOpen(next)
		if (next) setNow(Date.now())
		else if (unread) markAll.mutate()
	}

	return (
		<Popover.Root open={open} onOpenChange={toggle}>
			<Popover.Trigger asChild>
				<button
					className={cn('bell', open && 'is-open')}
					type='button'
					aria-label={unread ? `Avisos, ${unread} sin leer` : 'Avisos'}>
					<Icon name='bell' />
					{unread > 0 && (
						<span key={unread} className='bell__n num' aria-hidden='true'>
							{unread > 9 ? '9+' : unread}
						</span>
					)}
				</button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					className='menu notes'
					align='end'
					sideOffset={10}
					collisionPadding={12}>
					<header className='notes__head'>
						<b className='notes__title'>Avisos</b>
						{unread > 0 && (
							<span className='notes__count'>
								{unread} {unread === 1 ? 'nuevo' : 'nuevos'}
							</span>
						)}
						{unread > 0 && (
							<button
								className='notes__all'
								type='button'
								onClick={() => markAll.mutate()}>
								<Icon name='check' />
								Marcar como leídos
							</button>
						)}
					</header>
					{data.length ? (
						<div className='notes__body'>
							{groups(data).map(([title, list]) => (
								<section key={title} className='notes__group'>
									<h3 className='notes__when'>{title}</h3>
									<ul className='notes__list' role='list'>
										{list.map(n => (
											<li
												key={n.id}
												className={cn('note', !n.read && 'is-new')}
												data-tone={TONE[n.kind]}>
												<Link to={n.link ?? '/'} onClick={() => toggle(false)}>
													<span className='note__icon'>
														<Icon name={ICON[n.kind]} />
													</span>
													<span className='note__text'>
														<span className='note__body'>{n.body}</span>
														<small className='note__time'>
															{when(n.createdAt, now)}
														</small>
													</span>
													{!n.read && (
														<span className='note__dot' aria-label='Nuevo' />
													)}
												</Link>
											</li>
										))}
									</ul>
								</section>
							))}
						</div>
					) : (
						<div className='notes__empty'>
							<span className='notes__empty-icon'>
								<Icon name='bell' />
							</span>
							<b>Todo al día</b>
							<p className='muted small'>
								Aquí te avisamos cuando ganes {coinWord()} o algo esté por
								vencer.
							</p>
						</div>
					)}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}
