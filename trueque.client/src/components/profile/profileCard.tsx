import { Icon } from '@/components/ui/icon'
import { WalletCard } from '@/components/wallet/walletCard'
import { ROLE_NAMES } from '@/constants/stall'
import { useRequiredSession } from '@/hooks/auth/useSession'
import { useWalletPage } from '@/hooks/wallet/useWalletPage'
import { initials } from '@/utils/initials'

export function ProfileCard() {
	const session = useRequiredSession()
	const { person } = session
	const wallet = useWalletPage()
	const area = [person.areaName, person.departmentName]
		.filter(Boolean)
		.join(' · ')

	return (
		<section className='profile-card' aria-labelledby='profile-name'>
			<div className='profile-card__who'>
				<span className='who__avatar profile-card__avatar' aria-hidden='true'>
					{initials(person.fullName)}
				</span>
				<div className='profile-card__id'>
					<p className='kicker'>{ROLE_NAMES[session.role]}</p>
					<h1 className='h2' id='profile-name'>
						{person.fullName}
					</h1>
					<ul className='profile-card__tags' role='list'>
						<li>
							<Icon name='building' />
							{person.companyName}
						</li>
						{area && (
							<li>
								<Icon name='users' />
								{area}
							</li>
						)}
						<li>
							<Icon name='badge' />
							No. <span className='num'>{person.employeeNumber}</span>
						</li>
					</ul>
				</div>
			</div>
			<WalletCard
				inline
				balance={wallet.balance}
				earned={wallet.totals.earned}
				spent={wallet.totals.spent}
				expiringSoon={wallet.expiringSoon}
			/>
		</section>
	)
}
