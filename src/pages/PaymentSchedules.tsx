import { lazy, useContext, useState } from 'react'
import { AuthContext } from '@/app/providers/AuthContext'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { useUserPermissions } from '@/features/auth/hook/useUserPermissions'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { Loading } from '@/shared/ui/Loading'
import { PageTitle } from '@/shared/ui/PageTitle'

const PaymentSchedulesContent = lazy(() =>
	import('@/widgets/PaymentSchedule').then(m => ({ default: m.PaymentSchedulesContent }))
)

const PrivateLayout = lazy(() =>
	import('@/widgets/Layout/PrivateLayout').then(m => ({ default: m.PrivateLayout }))
)
const PublicLayout = lazy(() =>
	import('@/widgets/Layout/PublicLayout').then(m => ({ default: m.PublicLayout }))
)

const CURRENT_YEAR = new Date().getFullYear()

export default function PaymentSchedules() {
	const {
		auth: { isLogged, userType, user }
	} = useContext(AuthContext)
	const { data: permissionsData, isLoading: isLoadingPermissions } = useUserPermissions()

	const [year, setYear] = useState(CURRENT_YEAR)

	const effectiveUserType = permissionsData?.userType ?? userType ?? user?.userType ?? null
	const isPortalUser = effectiveUserType === UserTypeEnum.PORTAL

	if (isLogged && !effectiveUserType && isLoadingPermissions) {
		return <Loading />
	}

	const shouldUsePrivateLayout = Boolean(
		isLogged &&
			!isPortalUser &&
			(!permissionsData || permissionsData.permissions.length > 0)
	)

	if (shouldUsePrivateLayout) {
		return (
			<PrivateLayout>
				<DynamicBreadcrumb segments={['Calendario de pagos']} />
				<PageTitle title={`Calendario de pagos ${year}`} />
				<PaymentSchedulesContent
					currentYear={CURRENT_YEAR}
					year={year}
					setYear={setYear}
				/>
			</PrivateLayout>
		)
	}

	return (
		<>
			<PublicLayout
				title="Calendario de Pagos"
				subtitle="Consulta y descarga tu calendario de pagos de manera sencilla y rápida"
				backTo={isPortalUser ? '/portal' : '/login'}
				backLabel={isPortalUser ? 'Volver al Portal' : 'Volver al Login'}
			>
				<PaymentSchedulesContent
					currentYear={CURRENT_YEAR}
					year={year}
					setYear={setYear}
				/>
			</PublicLayout>
		</>
	)
}
