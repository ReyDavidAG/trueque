import { useLayoutEffect, useRef } from 'react'

import { prefersReducedMotion } from '@/utils/reducedMotion'

export function useTabThumb<T extends HTMLElement>(activeId: string) {
	const list = useRef<T>(null)
	const first = useRef(true)

	useLayoutEffect(() => {
		const el = list.current
		if (!el) return
		const place = () => {
			const tab = el.querySelector<HTMLElement>('[aria-selected="true"]')
			if (!tab) return
			el.style.setProperty('--thumb-x', `${tab.offsetLeft}px`)
			el.style.setProperty('--thumb-w', `${tab.offsetWidth}px`)
		}
		place()
		const tab = el.querySelector<HTMLElement>('[aria-selected="true"]')
		if (first.current) {
			first.current = false
			requestAnimationFrame(() => el.classList.add('is-ready'))
		} else {
			tab?.scrollIntoView({
				block: 'nearest',
				inline: 'nearest',
				behavior: prefersReducedMotion() ? 'auto' : 'smooth',
			})
		}
		const ro = new ResizeObserver(place)
		ro.observe(el)
		return () => ro.disconnect()
	}, [activeId])

	return list
}
