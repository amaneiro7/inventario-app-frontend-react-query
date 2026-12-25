import { lazy, Suspense, useContext } from 'react'
import { AuthContext } from '@/app/providers/AuthContext'
import { Navigate } from 'react-router-dom'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { Loading } from '@/shared/ui/Loading'

const FormLogin = lazy(async () =>
	import('@/features/auth/ui/FormLogin').then(m => ({ default: m.FormLogin }))
)

export default function Login() {
	const {
		auth: { isLogged, userType }
	} = useContext(AuthContext)

	if (isLogged) {
		return <Navigate to={userType === UserTypeEnum.PORTAL ? '/portal' : '/'} replace />
	}

	return (
		<Suspense fallback={<Loading />}>
			<FormLogin />
		</Suspense>
	)
}
