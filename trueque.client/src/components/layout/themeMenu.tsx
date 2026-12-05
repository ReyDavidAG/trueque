import { useState } from 'react'
import * as Popover from '@radix-ui/react-popover'

import { Icon } from '@/components/ui/icon'
import { type ThemeId, THEMES } from '@/constants/theme'
import { cn } from '@/utils/cn'
import { saveTheme, storedTheme } from '@/utils/theme'

function useTheme() {
	const [theme, setTheme] = useState<ThemeId>(storedTheme)
	const choose = (next: ThemeId) => {
		setTheme(next)
		saveTheme(next)
	}
	return [theme, choose] as const
}

export function ThemeOptions({
	name,
	className,
	value,
	onChoose,
}: {
	name: string
	className?: string
	value?: ThemeId
	onChoose?: (next: ThemeId) => void
}) {
	const [own, chooseOwn] = useTheme()
	const theme = value ?? own
	const choose = onChoose ?? chooseOwn
	return (
		<fieldset className={cn('menu__roles', className)}>
			<legend>Tema</legend>
			{THEMES.map(t => (
				<label key={t.id} className='theme-option'>
					<input
						type='radio'
						name={name}
						value={t.id}
						checked={theme === t.id}
						onChange={() => choose(t.id)}
					/>
					<Icon name={t.icon} />
					<span>{t.label}</span>
					<span
						className={`theme-option__swatch is-${t.id}`}
						aria-hidden='true'
					/>
				</label>
			))}
		</fieldset>
	)
}

export function ThemeMenu() {
	const [theme, choose] = useTheme()
	const current = THEMES.find(t => t.id === theme) ?? THEMES[0]

	return (
		<Popover.Root>
			<Popover.Trigger asChild>
				<button
					className='theme-btn'
					type='button'
					aria-label={`Tema: ${current.label}`}>
					<Icon name={current.icon} />
				</button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					className='menu theme-menu'
					align='end'
					sideOffset={10}
					collisionPadding={12}>
					<ThemeOptions name='theme' value={theme} onChoose={choose} />
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}
