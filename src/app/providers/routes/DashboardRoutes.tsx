import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { suspended } from './suspendedComponent'
import { ProtectedByPermissionRoute } from './ProtectedByPermissionRoute'
import { PERMISSIONS } from '@/shared/config/permissions'

const Dashboards = lazy(() => import('@/pages/Dashboard'))
const DashboardWrapper = lazy(() => import('@/app/layouts/DashBoardWrapper'))
const DashboardComputer = lazy(() => import('@/pages/DashboardComputer'))
const DashboardDeviceEvaluationHardware = lazy(
	() => import('@/pages/DashboardDeviceEvaluationHardware')
)
const DashboardShipments = lazy(() => import('@/pages/DashboardShipments'))

export default function DashboardRoutes() {
	return (
		<Routes>
			<Route element={suspended(DashboardWrapper)}>
				<Route index element={<Dashboards />} />
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.DASHBOARD.READ} />}
				>
					<Route path="computer" element={<DashboardComputer />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.DASHBOARD.READ_HARDWARE_EVALUATION_DASHBOARD}
						/>
					}
				>
					<Route
						path="evaluationhardware"
						element={<DashboardDeviceEvaluationHardware />}
					/>
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.SHIPMENTS.READ_LIST} />
					}
				>
					<Route path="shipments" element={<DashboardShipments />} />
				</Route>
			</Route>
		</Routes>
	)
}
