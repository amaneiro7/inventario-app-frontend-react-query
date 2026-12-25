import { Outlet } from 'react-router-dom'
import { lazy, memo, Suspense } from 'react'
import { ProtectedRoute } from '@/app/providers/routes/ProtectedRoute'
import { Loading } from '@/shared/ui/Loading'

const PrivateLayout = lazy(() =>
	import('./PrivateLayout').then(m => ({ default: m.PrivateLayout }))
)

const Layout = memo(() => {
	return (
		<Suspense fallback={<Loading />}>
			<PrivateLayout>
				<Suspense fallback={<Loading />}>
					<Outlet />
				</Suspense>
			</PrivateLayout>
		</Suspense>
	)
})

export default ProtectedRoute(Layout)
