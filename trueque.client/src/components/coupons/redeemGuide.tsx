import { useEffect, useRef } from 'react'

import { Icon } from '@/components/ui/icon'

interface Props {
	open: boolean
	place: string
	code: string
	onClose: () => void
}

export function RedeemGuide({ open, place, code, onClose }: Props) {
	const ref = useRef<HTMLDialogElement>(null)

	useEffect(() => {
		const d = ref.current
		if (!d) return
		if (open && !d.open) d.showModal()
		if (!open && d.open) d.close()
	}, [open])

	const steps = [
		['Ve al lugar', `Tu cupón se canjea en ${place}.`],
		[
			'Muestra el código',
			'En la lista de cupones toca «Mostrar código» y el cupón se voltea con su QR.',
		],
		[
			'Que lo escaneen',
			`Quien atiende escanea el QR. Si no hay cámara, díctale el código ${code}.`,
		],
		[
			'Listo',
			'El cupón se rompe y pasa a «Usados y vencidos». Ya no se puede volver a usar.',
		],
	] as const

	return (
		<dialog
			ref={ref}
			className='redeem-guide'
			aria-labelledby='redeem-guide-title'
			onClose={onClose}
			onClick={e => {
				if (e.target === e.currentTarget) onClose()
			}}>
			<div className='redeem-guide__body'>
				<header className='redeem-guide__head'>
					<p className='kicker'>Paso a paso</p>
					<h2 className='h3' id='redeem-guide-title'>
						¿Cómo canjear tu cupón?
					</h2>
				</header>
				<ol className='redeem-guide__steps' role='list'>
					{steps.map(([title, body], i) => (
						<li key={title}>
							<span className='redeem-guide__num' aria-hidden='true'>
								{i + 1}
							</span>
							<div>
								<h3 className='redeem-guide__title'>{title}</h3>
								<p>{body}</p>
							</div>
						</li>
					))}
				</ol>
				<button
					type='button'
					className='btn btn--grana btn--block'
					onClick={onClose}
					autoFocus>
					<Icon name='check' />
					Entendido
				</button>
			</div>
		</dialog>
	)
}
