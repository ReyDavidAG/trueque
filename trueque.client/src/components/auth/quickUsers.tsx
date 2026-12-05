const QUICK_USERS = [
	['99001', 'Colaborador'],
	['99002', 'Encargado'],
	['99003', 'RH'],
] as const

interface Props {
	disabled: boolean
	onPick: (employeeNumber: string) => void
}

export function QuickUsers({ disabled, onPick }: Props) {
	return (
		<div className='demo-users demo-users--quick'>
			<p className='demo-users__name'>Entra rápido como alguien de ejemplo</p>
			<div className='demo-users__people'>
				{QUICK_USERS.map(([n, role]) => (
					<button
						key={n}
						type='button'
						className='demo-users__btn'
						disabled={disabled}
						onClick={() => onPick(n)}>
						{role}
						<span className='num'>{n}</span>
					</button>
				))}
			</div>
		</div>
	)
}
