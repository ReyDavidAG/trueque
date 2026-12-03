import { Coin } from '@/components/ui/art'
import { Icon } from '@/components/ui/icon'
import { companyCoin } from '@/constants/coins'
import { LOCAL_DEMO_USERS } from '@/services/local/localBrands'
import { LOCAL_COMPANIES } from '@/services/local/localSeed'

const HOME_USERS = [
	['10001', 'Colaboradora'],
	['10002', 'Encargado'],
	['10003', 'RH'],
	['10004', 'Autoriza regalos'],
] as const

const ROLE_LABEL = { member: 'Colaborador', store: 'Encargado' } as const

interface Props {
	disabled: boolean
	onPick: (employeeNumber: string) => void
}

export function DemoUsers({ disabled, onPick }: Props) {
	const groups = LOCAL_COMPANIES.map(c => ({
		company: c,
		users:
			c.id === 'valle'
				? HOME_USERS.map(([n, role]) => ({ n, role }))
				: LOCAL_DEMO_USERS.filter(u => u.companyId === c.id).map(u => ({
						n: u.employeeNumber,
						role: ROLE_LABEL[u.role],
					})),
	}))

	return (
		<details className='demo-users'>
			<summary>
				<Icon name='users' />
				<span>
					Entrar como alguien de ejemplo
					<small>Una persona por empresa, cada una con su moneda.</small>
				</span>
				<Icon name='chevronDown' className='demo-users__chev' />
			</summary>
			<ul className='demo-users__list' role='list'>
				{groups.map(({ company, users }) => (
					<li key={company.id} className='demo-users__company'>
						<span className='demo-users__name'>
							<Coin coin={companyCoin(company.id)} />
							{company.name}
						</span>
						<span className='demo-users__people'>
							{users.map(u => (
								<button
									key={u.n}
									type='button'
									className='demo-users__btn'
									disabled={disabled}
									onClick={() => onPick(u.n)}>
									{u.role}
									<span className='num'>{u.n}</span>
								</button>
							))}
						</span>
					</li>
				))}
			</ul>
		</details>
	)
}
