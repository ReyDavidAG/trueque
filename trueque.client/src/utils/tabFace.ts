import { ROUTES } from '@/constants/routes'
import { coinWord } from '@/utils/coin'
import { prefersReducedMotion } from '@/utils/reducedMotion'
import { shopFrame } from '@/utils/shopMark'

const BRAND = 'La tiendita'
const FRAME_MS = 90
const PERIOD_MS = 3200

const PAGES: [RegExp, string][] = [
	[/^\/$/, 'La tienda'],
	[/^\/products\//, 'Producto'],
	[/^\/trade\//, 'Hacer trueque'],
	[/^\/trades\//, 'Recibo'],
	[new RegExp(`^${ROUTES.profile}`), 'Mi perfil'],
	[new RegExp(`^${ROUTES.earn}`), 'Cómo gano'],
	[new RegExp(`^${ROUTES.newProduct}`), 'Publicar producto'],
	[/^\/panel\/edit\//, 'Editar producto'],
	[new RegExp(`^${ROUTES.panel}`), 'Mi anaquel'],
	[new RegExp(`^${ROUTES.redeem}`), 'Canjear cupón'],
	[new RegExp(`^${ROUTES.dashboard}`), 'Tablero'],
	[new RegExp(`^${ROUTES.settings}`), 'Ajustes'],
	[new RegExp(`^${ROUTES.signIn}`), 'Entrar'],
]

export const pageTitle = (path: string) => {
	const page = PAGES.find(([re]) => re.test(path))?.[1]
	return page ? `${BRAND} · ${page.replace('{coin}', coinWord())}` : BRAND
}

export function installTabFace(
	subscribe: (fn: (path: string) => void) => () => void,
	path: string
) {
	document.title = pageTitle(path)
	const unsubscribe = subscribe(next => {
		document.title = pageTitle(next)
	})
	let interval = 0
	const stopSwing = () => window.clearInterval(interval)
	let onVisibility: () => void = () => {}

	const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
	if (link && !prefersReducedMotion()) {
		const start = performance.now()
		const drawFrame = () => {
			const frame = shopFrame((performance.now() - start) / PERIOD_MS)
			link.href = `data:image/svg+xml,${encodeURIComponent(frame)}`
		}
		const startSwing = () => {
			stopSwing()
			interval = window.setInterval(drawFrame, FRAME_MS)
		}
		onVisibility = () => (document.hidden ? stopSwing() : startSwing())
		document.addEventListener('visibilitychange', onVisibility)
		if (!document.hidden) startSwing()
	}

	return () => {
		stopSwing()
		document.removeEventListener('visibilitychange', onVisibility)
		unsubscribe()
	}
}
