import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import MonitoringWrapper from '@/app/layouts/MonitoringWrapper'
import { ProtectedByPermissionRoute } from './ProtectedByPermissionRoute'
import { PERMISSIONS } from '@/shared/config/permissions'

const AgencyMapPage = lazy(() => import('@/pages/MonitoringAgencyMapChart'))
const AdministrativeSiteMapPage = lazy(() => import('@/pages/MonitoringSiteMapChart'))
const Monitoring = lazy(() => import('@/pages/Monitoring'))
const MonitoringDevice = lazy(() => import('@/pages/MonitoringDevice'))
const MonitoringLocation = lazy(() => import('@/pages/MonitoringLocation'))

export default function MonitoringRoutes() {
	return (
		<Routes>
			<Route element={<MonitoringWrapper />}>
				<Route index element={<Monitoring />} />
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.DEVICES.READ_MONITORING_DASHBOARD}
						/>
					}
				>
					<Route path="device" element={<MonitoringDevice />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD}
						/>
					}
				>
					<Route path="location" element={<MonitoringLocation />} />
					<Route path="agencymap" element={<AgencyMapPage />} />
					<Route
						path="administrativesitemap"
						element={<AdministrativeSiteMapPage />}
					/>
				</Route>
			</Route>
		</Routes>
	)
}
