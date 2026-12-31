import { type JSX, lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import { ProtectedByPermissionRoute } from './ProtectedByPermissionRoute'
import { SUPPORT_FORMATS_PERMISSIONS } from './routePermissions'
import { suspended } from './suspendedComponent'
import { PERMISSIONS } from '@/shared/config/permissions'
import { FEATURE_FLAGS } from '@/shared/config/featureFlags'
import { Loading } from '@/shared/ui/Loading'

import UnauthorizedPage from '@/pages/403'
import NotFound from '@/pages/404'
import ErrorPage from '@/pages/500'
import ListRoutes from './ListRoutes'
import FormRoutes from './FormRoutes'
import MonitoringRoutes from './MonitoringRoutes'
import DashboardRoutes from './DashboardRoutes'
import UserManagementRoutes from './UserManagementRoutes'

const Login = lazy(() => import('@/pages/Login'))
const EmployeeSignature = lazy(() => import('@/pages/EmployeeSignature'))

const Layout = lazy(() => import('@/widgets/Layout/Layout'))
const Home = lazy(() => import('@/pages/Home'))
const NoPermissionsPage = lazy(() => import('@/pages/NoPermissionsPage'))
const Portal = lazy(() => import('@/pages/Portal'))
const Profile = lazy(() => import('@/pages/Profile'))
const Settings = lazy(() => import('@/pages/Settings'))
const PaymentSchedules = lazy(() => import('@/pages/PaymentSchedules'))
const SupportFormats = lazy(() => import('@/pages/SupportFormats'))
const DeviceDetail = lazy(() => import('@/pages/DeviceDetail'))
const EmployeeDetail = lazy(() => import('@/pages/EmployeeDetail'))
const LocationDetail = lazy(() => import('@/pages/LocationDetail'))
const InventoryAudit = lazy(() => import('@/pages/InventoryAudit'))
const DeviceImport = lazy(() => import('@/pages/DeviceImport'))
const LocationExplorer = lazy(() => import('@/pages/LocationExplorer'))
const OrganizationChart = lazy(() => import('@/pages/OrganizationChart'))
const Todos = lazy(() => import('@/pages/Todos'))
const Tickets = lazy(() => import('@/pages/Tickets'))
const LegacyTickets = lazy(() => import('@/pages/LegacyTickets'))
const SoftwareManagement = lazy(() => import('@/pages/SoftwareManagement'))
const KnowledgeBase = lazy(() => import('@/pages/KnowledgeBase'))
const DesignSystem = lazy(() => import('@/pages/DesignSystem'))
/**
 * `AppRoutes`
 * @component
 * @description Componente que define todas las rutas de la aplicación utilizando `react-router-dom`.
 * Implementa lazy loading para los componentes de página para optimizar el rendimiento inicial.
 * @returns {JSX.Element} Las rutas configuradas de la aplicación.
 */
export function AppRoutes(): JSX.Element {
	return (
		<Suspense fallback={<Loading />}>
			{/* Suspense global para todas las rutas */}
			<Routes>
				<Route path="/403" element={<UnauthorizedPage />} />
				<Route path="/500" element={<ErrorPage onReset={() => {}} />} />
				<Route path="/error" element={<ErrorPage onReset={() => {}} />} />
				<Route path="/login" element={suspended(Login)} />
				<Route path="/employee-signature" element={suspended(EmployeeSignature)} />
				<Route path="payment-schedules" element={suspended(PaymentSchedules)} />
				<Route path="/no-permissions" element={suspended(NoPermissionsPage)} />
				<Route path="/portal" element={suspended(Portal)} />
				<Route path="/" element={suspended(Layout)}>
					<Route index element={suspended(Home)} />
					<Route path="profile" element={suspended(Profile)} />
					<Route
						element={
							<ProtectedByPermissionRoute
								anyOfPermissions={SUPPORT_FORMATS_PERMISSIONS}
							/>
						}
					>
						<Route path="support-formats" element={suspended(SupportFormats)} />
					</Route>
					{FEATURE_FLAGS.ticketsModule && (
						<Route
							element={
								<ProtectedByPermissionRoute
									anyOfPermissions={[
										PERMISSIONS.TICKETS.READ_OWN,
										PERMISSIONS.TICKETS.READ,
										PERMISSIONS.TICKETS.READ_LIST,
										PERMISSIONS.TICKETS.READ_DASHBOARD,
										PERMISSIONS.TICKET_CATALOG.READ_LIST
									]}
								/>
							}
						>
							<Route path="tickets" element={suspended(Tickets)} />
						</Route>
					)}
					{FEATURE_FLAGS.tickets && (
						<Route
							element={
								<ProtectedByPermissionRoute
									permission={PERMISSIONS.ADMIN.CLEAR_CACHE}
								/>
							}
						>
							{/* Con el módulo nuevo desactivado, el legacy conserva su ruta original /tickets */}
							<Route
								path={FEATURE_FLAGS.ticketsModule ? 'legacy-tickets' : 'tickets'}
								element={suspended(LegacyTickets)}
							/>
						</Route>
					)}
					<Route
						element={
							<ProtectedByPermissionRoute permission={PERMISSIONS.SETTINGS.UPDATE} />
						}
					>
						<Route path="settings" element={suspended(Settings)} />
					</Route>

					<Route
						element={<ProtectedByPermissionRoute permission={PERMISSIONS.DEVICES.READ} />}
					>
						<Route path="device/:id" element={suspended(DeviceDetail)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute permission={PERMISSIONS.EMPLOYEES.READ} />
						}
					>
						<Route path="employee/:id" element={suspended(EmployeeDetail)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute permission={PERMISSIONS.LOCATIONS.READ} />
						}
					>
						<Route path="location/:id" element={suspended(LocationDetail)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute
								permission={PERMISSIONS.DEVICES.READ_LIST}
							/>
						}
					>
						<Route path="audit" element={suspended(InventoryAudit)} />
						<Route path="explorer/locations" element={suspended(LocationExplorer)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute
								anyOfPermissions={[
									PERMISSIONS.IMPORTS.PREVIEW,
									PERMISSIONS.IMPORTS.READ_ALIASES
								]}
							/>
						}
					>
						<Route path="imports/devices" element={suspended(DeviceImport)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute
								permission={PERMISSIONS.UNIDADES.READ_LIST}
							/>
						}
					>
						<Route path="organization" element={suspended(OrganizationChart)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute permission={PERMISSIONS.TODOS.READ_LIST} />
						}
					>
						<Route path="todos" element={suspended(Todos)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute
								anyOfPermissions={[
									PERMISSIONS.SOFTWARE.READ_LIST,
									PERMISSIONS.SOFTWARE_LICENSES.READ_LIST,
									PERMISSIONS.SOFTWARE_ASSIGNMENTS.READ_LIST,
									PERMISSIONS.SOFTWARE_PROFILES.READ_LIST
								]}
							/>
						}
					>
						<Route path="software" element={suspended(SoftwareManagement)} />
					</Route>
					<Route
						element={
							<ProtectedByPermissionRoute
								anyOfPermissions={[
									PERMISSIONS.MANUALS.READ_LIST,
									PERMISSIONS.KNOWN_ERRORS.READ_LIST
								]}
							/>
						}
					>
						<Route path="knowledge-base" element={suspended(KnowledgeBase)} />
					</Route>
					<Route path="list/*" element={<ListRoutes />} />
					<Route path="form/*" element={<FormRoutes />} />
					<Route path="monitoring/*" element={<MonitoringRoutes />} />
					<Route path="dashboard/*" element={<DashboardRoutes />} />
					<Route path="user-management/*" element={<UserManagementRoutes />} />
					{import.meta.env.DEV ? (
						<Route path="design-system" element={suspended(DesignSystem)} />
					) : (
						<Route
							element={
								<ProtectedByPermissionRoute
									permission={PERMISSIONS.ADMIN.CLEAR_CACHE}
								/>
							}
						>
							<Route path="design-system" element={suspended(DesignSystem)} />
						</Route>
					)}
				</Route>
				<Route path="*" element={<NotFound />} />
			</Routes>
		</Suspense>
	)
}
