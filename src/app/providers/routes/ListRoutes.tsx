import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import ListWrapper from '@/app/layouts/ListWrapper'
import { ProtectedByPermissionRoute } from './ProtectedByPermissionRoute'
import { PERMISSIONS } from '@/shared/config/permissions'

const List = lazy(() => import('@/pages/List'))
const ListComputer = lazy(() => import('@/pages/ListComputer'))
const ListMonitor = lazy(() => import('@/pages/ListMonitor'))
const ListPrinter = lazy(() => import('@/pages/ListPrinter'))
const ListParts = lazy(() => import('@/pages/ListParts'))
const ListPower = lazy(() => import('@/pages/ListPower'))
const ListNetwork = lazy(() => import('@/pages/ListNetwork'))
const ListFinantialPrinter = lazy(() => import('@/pages/ListFinantialPrinter'))
const ListModels = lazy(() => import('@/pages/ListModel'))
const ListEmployee = lazy(() => import('@/pages/ListEmployee'))
const ListSite = lazy(() => import('@/pages/ListSite'))
const ListHistory = lazy(() => import('@/pages/ListHistory'))
const ListShipment = lazy(() => import('@/pages/ListShipment'))
const ListAccessControl = lazy(() => import('@/pages/ListAccessControl'))
const ListMigrationRules = lazy(() => import('@/pages/ListMigrationRules'))
const ListCatalogs = lazy(() => import('@/pages/ListCatalogs'))

export default function ListRoutes() {
	return (
		<Routes>
			<Route element={<ListWrapper />}>
				<Route index element={<List />} />
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.EMPLOYEES.READ_LIST} />
					}
				>
					<Route path="usuarios" element={<ListEmployee />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.DEVICES.READ_LIST} />
					}
				>
					<Route path="computer" element={<ListComputer />} />
					<Route path="monitor" element={<ListMonitor />} />
					<Route path="printer" element={<ListPrinter />} />
					<Route path="finantialprinter" element={<ListFinantialPrinter />} />
					<Route path="parts" element={<ListParts />} />
					<Route path="power" element={<ListPower />} />
					<Route path="network" element={<ListNetwork />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.MODELS.READ_LIST} />
					}
				>
					<Route path="model" element={<ListModels />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.LOCATIONS.READ_LIST} />
					}
				>
					<Route path="location" element={<ListSite />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.HISTORY.READ_LIST} />
					}
				>
					<Route path="history" element={<ListHistory />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.SHIPMENTS.READ_LIST} />
					}
				>
					<Route path="shipment" element={<ListShipment />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.ACCESS_POLICIES.READ_LIST}
						/>
					}
				>
					<Route path="access-control" element={<ListAccessControl />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.MIGRATION_RULES.READ_LIST}
						/>
					}
				>
					<Route path="migration-rules" element={<ListMigrationRules />} />
				</Route>
				<Route path="catalogs" element={<ListCatalogs />} />
			</Route>
		</Routes>
	)
}
