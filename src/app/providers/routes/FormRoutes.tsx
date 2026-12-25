import { lazy } from 'react'
import { Route, Routes } from 'react-router-dom'
import { suspended } from './suspendedComponent'
import { ProtectedByPermissionRoute } from './ProtectedByPermissionRoute'
import { PERMISSIONS } from '@/shared/config/permissions'

const Form = lazy(() => import('@/pages/Form'))
const FormBrand = lazy(() => import('@/pages/FormBrand'))
const FormClearCache = lazy(() => import('@/pages/FormClearCache'))
const FormPermission = lazy(() => import('@/pages/FormPermission'))
const FormPermissionGroup = lazy(() => import('@/pages/FormPermissionGroup'))
const FormAccessPolicy = lazy(() => import('@/pages/FormAccessPolicy'))
const FormShipment = lazy(() => import('@/pages/FormShipment'))
const FormEmployee = lazy(() => import('@/pages/FormEmployee'))
const FormModel = lazy(() => import('@/pages/FormModel'))
const FormRegion = lazy(() => import('@/pages/FormRegion'))
const FormCity = lazy(() => import('@/pages/FormCity'))
const FormISPLink = lazy(() => import('@/pages/FormISPLink'))
const FormSite = lazy(() => import('@/pages/FormSite'))
const FormCargo = lazy(() => import('@/pages/FormCargo'))
const FormUnidad = lazy(() => import('@/pages/FormUnidad'))
const FormLocation = lazy(() => import('@/pages/FormLocation'))
const FormProcessor = lazy(() => import('@/pages/FormProcessor'))
const FormOperatingSystem = lazy(() => import('@/pages/FormOperatingSystem'))
const FormSoftwareProfile = lazy(() => import('@/pages/FormSoftwareProfile'))
const FormManual = lazy(() => import('@/pages/FormManual'))
const FormKnownError = lazy(() => import('@/pages/FormKnownError'))
const FormDevice = lazy(() => import('@/pages/FormDevice'))
const FormMigrationRule = lazy(() => import('@/pages/FormMigrationRule'))
const FormWrapper = lazy(() => import('@/app/layouts/FormWrapper'))

export default function FormRoutes() {
	return (
		<Routes>
			<Route element={suspended(FormWrapper)}>
				<Route index element={<Form />} />
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.SHIPMENTS.CREATE} />
					}
				>
					<Route path="shipment/add" element={<FormShipment />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.SHIPMENTS.READ} />}
				>
					<Route path="shipment/edit/:id" element={<FormShipment />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.DEVICES.CREATE} />}
				>
					<Route path="device/add" element={<FormDevice />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.DEVICES.READ} />}
				>
					<Route path="device/edit/:id" element={<FormDevice />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.MIGRATION_RULES.CREATE}
						/>
					}
				>
					<Route path="migration-rules/add" element={<FormMigrationRule />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.MIGRATION_RULES.READ} />
					}
				>
					<Route path="migration-rules/edit/:id" element={<FormMigrationRule />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.EMPLOYEES.CREATE} />
					}
				>
					<Route path="employee/add" element={<FormEmployee />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.EMPLOYEES.READ} />}
				>
					<Route path="employee/edit/:id" element={<FormEmployee />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.BRANDS.CREATE} />}
				>
					<Route path="brand/add" element={<FormBrand />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.BRANDS.READ} />}
				>
					<Route path="brand/edit/:id" element={<FormBrand />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.ACCESS_POLICIES.CREATE}
						/>
					}
				>
					<Route path="access-policy/add" element={<FormAccessPolicy />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.ACCESS_POLICIES.READ} />
					}
				>
					<Route path="access-policy/edit/:id" element={<FormAccessPolicy />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.PERMISSIONS.CREATE} />
					}
				>
					<Route path="permission/add" element={<FormPermission />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.PERMISSIONS.READ} />
					}
				>
					<Route path="permission/edit/:id" element={<FormPermission />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.PERMISSION_GROUPS.CREATE}
						/>
					}
				>
					<Route path="permission-groups/add" element={<FormPermissionGroup />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.PERMISSION_GROUPS.READ}
						/>
					}
				>
					<Route path="permission-groups/edit/:id" element={<FormPermissionGroup />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.UNIDADES.CREATE} />
					}
				>
					<Route path="unidad/add" element={<FormUnidad />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.UNIDADES.READ} />}
				>
					<Route path="unidad/edit/:id" element={<FormUnidad />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.MODELS.CREATE} />}
				>
					<Route path="model/add" element={<FormModel />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.MODELS.READ} />}
				>
					<Route path="model/edit/:id" element={<FormModel />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.REGIONS.READ} />}
				>
					<Route path="region" element={<FormRegion />} />
					<Route path="region/edit/:id" element={<FormRegion />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.SITES.CREATE} />}
				>
					<Route path="site/add" element={<FormSite />} />
				</Route>
				<Route element={<ProtectedByPermissionRoute permission={PERMISSIONS.SITES.READ} />}>
					<Route path="site/edit/:id" element={<FormSite />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.LOCATIONS.CREATE} />
					}
				>
					<Route path="location/add" element={<FormLocation />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.LOCATIONS.READ} />}
				>
					<Route path="location/edit/:id" element={<FormLocation />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.CITIES.CREATE} />}
				>
					<Route path="city/add" element={<FormCity />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.CITIES.READ} />}
				>
					<Route path="city/edit/:id" element={<FormCity />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.ISP_LINKS.CREATE} />
					}
				>
					<Route path="isplink/add" element={<FormISPLink />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.ISP_LINKS.READ} />}
				>
					<Route path="isplink/edit/:id" element={<FormISPLink />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.CARGOS.CREATE} />}
				>
					<Route path="cargo/add" element={<FormCargo />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.CARGOS.READ} />}
				>
					<Route path="cargo/edit/:id" element={<FormCargo />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.PROCESSORS.CREATE} />
					}
				>
					<Route path="processor/add" element={<FormProcessor />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.PROCESSORS.READ} />
					}
				>
					<Route path="processor/edit/:id" element={<FormProcessor />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.OPERATING_SYSTEM.CREATE}
						/>
					}
				>
					<Route path="operating-system/add" element={<FormOperatingSystem />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.OPERATING_SYSTEM.READ}
						/>
					}
				>
					<Route path="operating-system/edit/:id" element={<FormOperatingSystem />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.SOFTWARE_PROFILES.CREATE}
						/>
					}
				>
					<Route path="software-profile/add" element={<FormSoftwareProfile />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute
							permission={PERMISSIONS.SOFTWARE_PROFILES.READ}
						/>
					}
				>
					<Route path="software-profile/edit/:id" element={<FormSoftwareProfile />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.MANUALS.CREATE} />}
				>
					<Route path="manual/add" element={<FormManual />} />
				</Route>
				<Route
					element={<ProtectedByPermissionRoute permission={PERMISSIONS.MANUALS.READ} />}
				>
					<Route path="manual/edit/:id" element={<FormManual />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.KNOWN_ERRORS.CREATE} />
					}
				>
					<Route path="known-error/add" element={<FormKnownError />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.KNOWN_ERRORS.READ} />
					}
				>
					<Route path="known-error/edit/:id" element={<FormKnownError />} />
				</Route>
				<Route
					element={
						<ProtectedByPermissionRoute permission={PERMISSIONS.ADMIN.CLEAR_CACHE} />
					}
				>
					<Route path="admin-clear-cache" element={<FormClearCache />} />
				</Route>
			</Route>
		</Routes>
	)
}
