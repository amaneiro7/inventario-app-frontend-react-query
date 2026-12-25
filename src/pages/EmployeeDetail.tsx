import { useParams } from 'react-router-dom'
import { useGetEmployee } from '@/entities/employee/employee/infra/hook/useGetEmployee'
import { EmployeeDeviceSummaryCard } from '@/entities/employee/employee/infra/ui/EmployeeDeviceSummaryCard'
import { employeeTypeTranslations } from '@/entities/employee/employee/infra/ui/employeeTypeTranslations'
import { hierarchyLevelTranslations } from '@/entities/employee/unidad/infra/ui/hierarchyLevelTranslations'
import { UserStatusEnum } from '@/entities/user/domain/value-objects/UserStatus'
import {
	USER_STATUS_BADGE_VARIANT,
	USER_STATUS_LABELS,
	USER_TYPE_BADGE_VARIANT,
	USER_TYPE_LABELS,
	UserTypeEnum
} from '@/entities/user/domain/value-objects/UserType'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	buildDetailPath,
	resolveEmployeeDisplayName
} from '@/features/entity-detail/model/detailFormatters'
import { EntityDetailShell } from '@/features/entity-detail/ui/EntityDetailShell'
import { EntityHistoryCard } from '@/features/entity-detail/ui/EntityHistoryCard'
import { EntityTodosCard } from '@/features/todo-management/ui/EntityTodosCard'
import { PERMISSIONS } from '@/shared/config/permissions'
import { convertNumberMiles } from '@/shared/lib/utils/convertNumberMiles'
import { formatearTelefono } from '@/shared/lib/utils/formatearTelefono'
import { Badge } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { Icon } from '@/shared/ui/icon/Icon'

export default function EmployeeDetail() {
	const { id = '' } = useParams<{ id: string }>()
	const { hasPermission } = usePermissionCheck()
	const { data: employee, isLoading, isError, isNotFound, refetch } = useGetEmployee({ id })

	const displayName = employee ? resolveEmployeeDisplayName(employee) : 'Detalle de Empleado'
	const canEdit = hasPermission(PERMISSIONS.EMPLOYEES.READ)
	const canViewDevices = hasPermission(PERMISSIONS.DEVICES.READ)
	const canViewLocation = hasPermission(PERMISSIONS.LOCATIONS.READ)
	const canCreateUser = hasPermission(PERMISSIONS.USERS.CREATE)
	const canReadUser = hasPermission(PERMISSIONS.USERS.READ)

	const employeeUser = employee?.user ?? null
	const accountAction = (() => {
		if (!employee) return undefined
		if (!employeeUser && canCreateUser) {
			return (
				<LinkAsButton
					to={`/user-management/register?employeeId=${encodeURIComponent(employee.id)}`}
					text="Crear usuario"
					color="blanco"
					buttonSize="medium"
					icon={<Icon name="userPlus" aria-hidden="true" className="h-4 w-4" />}
				/>
			)
		}
		if (employeeUser?.userType === UserTypeEnum.PORTAL && canCreateUser) {
			return (
				<LinkAsButton
					to={`/user-management/register?employeeId=${encodeURIComponent(employee.id)}&promote=true`}
					text="Promover a Staff"
					color="blue"
					buttonSize="medium"
					icon={<Icon name="userPlus" aria-hidden="true" className="h-4 w-4" />}
				/>
			)
		}
		if (
			(employeeUser?.userType === UserTypeEnum.STAFF ||
				employeeUser?.userType === UserTypeEnum.SYSTEM) &&
			canReadUser
		) {
			return (
				<LinkAsButton
					to={`/user-management/profile/${encodeURIComponent(employeeUser.id)}`}
					text="Ver cuenta"
					color="blanco"
					buttonSize="medium"
					icon={<Icon name="shield" aria-hidden="true" className="h-4 w-4" />}
				/>
			)
		}
		return undefined
	})()

	const cedula =
		employee?.cedula && employee.nationality
			? `${employee.nationality}-${convertNumberMiles(employee.cedula)}`
			: undefined
	const phones = employee?.phone?.map(tel => formatearTelefono(tel)).join(' / ')
	const extensions = employee?.extension?.map(ext => formatearTelefono(ext)).join(' / ')
	const hierarchyLevels = employee?.unidad?.full_chain?.levels ?? []

	return (
		<EntityDetailShell
			seoTitle={employee ? `${displayName} | Ficha de Empleado` : 'Detalle de Empleado'}
			seoDescription="Ficha organizacional, datos de contacto, equipos asignados e historial del empleado."
			pageTitle={displayName}
			breadcrumbs={[
				{ label: 'Listas', href: '/list' },
				{ label: 'Empleados', href: '/list/usuarios?isStillWorking=true' },
				displayName
			]}
			entityHeading={displayName}
			entitySubtitle={employee ? `@${employee.userName} · ${employee.email || 'Sin correo'}` : undefined}
			headingIcon="user"
			badges={
				employee && (
					<>
						<Badge
							variant={employee.isStillWorking ? 'success-soft' : 'neutral'}
							size="md"
						>
							{employee.isStillWorking ? 'Activo' : 'Inactivo'}
						</Badge>
						<Badge variant="info-soft" size="md">
							{employeeTypeTranslations[employee.type] ?? employee.type}
						</Badge>
						{employeeUser && (
							<Badge
								variant={USER_TYPE_BADGE_VARIANT[employeeUser.userType] ?? 'neutral'}
								size="md"
							>
								{USER_TYPE_LABELS[employeeUser.userType] ?? employeeUser.userType}
							</Badge>
						)}
						{employeeUser && employeeUser.status !== UserStatusEnum.ACTIVE && (
							<Badge
								variant={USER_STATUS_BADGE_VARIANT[employeeUser.status] ?? 'neutral'}
								size="md"
							>
								{USER_STATUS_LABELS[employeeUser.status] ?? employeeUser.status}
							</Badge>
						)}
						{employee.employeeCode && (
							<Badge variant="outline" size="md" className="font-mono">
								Código: {employee.employeeCode}
							</Badge>
						)}
					</>
				)
			}
			isLoading={isLoading}
			isError={isError}
			isNotFound={!id || isNotFound}
			hasData={Boolean(employee)}
			onRetry={() => {
				void refetch()
			}}
			backPath="/list/usuarios?isStillWorking=true"
			backLabel="Volver a empleados"
			editPath={employee ? `/form/employee/edit/${employee.id}` : undefined}
			editState={employee ? { employee } : undefined}
			canEdit={canEdit}
			extraActions={accountAction}
			notFoundTitle="Empleado no encontrado"
			notFoundMessage="El empleado solicitado no existe o no está disponible."
		>
			{employee && (
				<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
					<CardDetail
						title="Información Personal y de Contacto"
						icon={<Icon name="contact" aria-hidden="true" className="h-5 w-5" />}
					>
						<div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
							<DetailItem label="Usuario" value={employee.userName} />
							<DetailItem label="Cédula" value={cedula} />
							<DetailItem label="Código de empleado" value={employee.employeeCode} />
							<DetailItem label="Email" value={employee.email} />
							<DetailItem label="Teléfonos" value={phones} />
							<DetailItem label="Extensiones" value={extensions} />
							<DetailItem
								label="Acceso al sistema"
								value={
									employeeUser
										? `${USER_TYPE_LABELS[employeeUser.userType] ?? employeeUser.userType} (${USER_STATUS_LABELS[employeeUser.status] ?? employeeUser.status})`
										: 'Sin cuenta'
								}
							/>
						</div>
					</CardDetail>

					<CardDetail
						title="Información Organizacional"
						icon={<Icon name="briefcase" aria-hidden="true" className="h-5 w-5" />}
						headerAction={
							canViewLocation && employee.locationId ? (
								<LinkAsButton
									to={buildDetailPath('location', employee.locationId)}
									text="Ver ubicación"
									color="blanco"
									buttonSize="small"
									icon={
										<Icon
											name="mapPin"
											aria-hidden="true"
											className="h-3.5 w-3.5"
										/>
									}
								/>
							) : undefined
						}
					>
						<DetailItem label="Cargo" value={employee.cargo?.name ?? 'N/A'} />
						<DetailItem
							label="Unidad específica"
							value={employee.unidad?.name ?? 'N/A'}
						/>
						<DetailItem label="Ubicación" value={employee.location?.name ?? 'N/A'} />
						{hierarchyLevels.map((level, index) => {
							const levelNum = index + 1
							const levelName = hierarchyLevelTranslations[levelNum]
							const label = `Nivel ${levelNum}${levelName ? ` (${levelName})` : ''}`
							return <DetailItem key={`${level}-${index}`} label={label} value={level} />
						})}
					</CardDetail>

					<div data-tour="employee-devices" className="lg:col-span-2">
						<CardDetail
							title={`Equipos asignados (${employee.devices?.length ?? 0})`}
							icon={<Icon name="laptop" aria-hidden="true" className="h-5 w-5" />}
						>
						{!employee.devices || employee.devices.length === 0 ? (
							<p className="text-muted-foreground text-xs">
								Este empleado no tiene equipos asignados actualmente.
							</p>
						) : (
							<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
								{employee.devices.map(device => (
									<div key={device.id} className="space-y-2">
										<EmployeeDeviceSummaryCard device={device} />
										{canViewDevices && (
											<div className="flex justify-end gap-2">
												<LinkAsButton
													to={buildDetailPath('device', device.id)}
													text="Ver ficha"
													color="blanco"
													buttonSize="small"
												/>
											</div>
										)}
									</div>
								))}
							</div>
						)}
						</CardDetail>
					</div>

					<EntityTodosCard
						entityType="employee"
						entityId={employee.id}
						entityLabel={displayName}
						className="lg:col-span-2"
					/>

					<EntityHistoryCard history={employee.history} className="lg:col-span-2" />
				</div>
			)}
		</EntityDetailShell>
	)
}
