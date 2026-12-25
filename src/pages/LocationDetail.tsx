import { Link, useParams } from 'react-router-dom'
import { ExternalLink, MapPin } from 'lucide-react'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { useGetAllEmployees } from '@/entities/employee/employee/infra/hook/useGetAllEmployee'
import { useGetLocation } from '@/entities/locations/locations/infra/hook/useGetLocation'
import { buildGoogleMapsUrl } from '@/entities/locations/site/lib/buildGoogleMapsUrl'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	buildDetailPath,
	formatDetailDateTime,
	resolveDeviceDisplayTitle,
	resolveDeviceStatusBadgeVariant,
	resolveEmployeeDisplayName
} from '@/features/entity-detail/model/detailFormatters'
import { EntityDetailShell } from '@/features/entity-detail/ui/EntityDetailShell'
import { EntityTodosCard } from '@/features/todo-management/ui/EntityTodosCard'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { DetailItem } from '@/shared/ui/DescriptionList/DetailItem'
import { Icon } from '@/shared/ui/icon/Icon'

export default function LocationDetail() {
	const { id = '' } = useParams<{ id: string }>()
	const { hasPermission } = usePermissionCheck()
	const { data: location, isLoading, isError, isNotFound, refetch } = useGetLocation({ id })

	const canEdit = hasPermission(PERMISSIONS.LOCATIONS.READ)
	const canReadDevices = hasPermission(PERMISSIONS.DEVICES.READ_LIST)
	const canReadEmployees = hasPermission(PERMISSIONS.EMPLOYEES.READ_LIST)
	const canReadMonitoring = hasPermission(PERMISSIONS.LOCATIONS.READ_MONITORING_DASHBOARD)

	const { data: devicesResponse, isLoading: isLoadingDevices } = useGetAllDevicesInputSearch(
		{ locationId: id, pageSize: 25 },
		{ enabled: Boolean(id && canReadDevices) }
	)

	const { data: employeesResponse, isLoading: isLoadingEmployees } = useGetAllEmployees(
		{ locationId: id, pageSize: 25 },
		{ enabled: Boolean(id && canReadEmployees) }
	)

	const displayTitle = location?.name ?? 'Detalle de Ubicación'
	const locationDevices = devicesResponse?.data ?? []
	const locationEmployees = employeesResponse?.data ?? []
	const mapsLink = buildGoogleMapsUrl(location?.site)

	return (
		<EntityDetailShell
			seoTitle={location ? `${displayTitle} | Ficha de Ubicación` : 'Detalle de Ubicación'}
			seoDescription="Información geográfica, conectividad ISP, inventario de equipos y personal asignado a la ubicación."
			pageTitle={displayTitle}
			breadcrumbs={[
				{ label: 'Listas', href: '/list' },
				{ label: 'Sitios', href: '/list/location' },
				displayTitle
			]}
			entityHeading={displayTitle}
			entitySubtitle={
				location
					? [
							location.typeOfSite?.name,
							location.site?.city?.name,
							location.site?.city?.state?.name
						]
							.filter(Boolean)
							.join(' · ')
					: undefined
			}
			headingIcon="mapPin"
			badges={
				location && (
					<>
						{location.locationStatus?.name && (
							<Badge variant="info-soft" size="md">
								{location.locationStatus.name}
							</Badge>
						)}
						{location.typeOfSite?.name && (
							<Badge variant="neutral" size="md">
								{location.typeOfSite.name}
							</Badge>
						)}
						{location.agencyClassification && (
							<Badge variant="outline" size="md">
								{location.agencyClassification}
							</Badge>
						)}
					</>
				)
			}
			isLoading={isLoading}
			isError={isError}
			isNotFound={!id || isNotFound}
			hasData={Boolean(location)}
			onRetry={() => {
				void refetch()
			}}
			backPath="/list/location"
			backLabel="Volver a ubicaciones"
			editPath={location ? `/form/location/edit/${location.id}` : undefined}
			canEdit={canEdit}
			extraActions={
				mapsLink || canReadMonitoring ? (
					<div className="flex flex-wrap items-center gap-2">
						{mapsLink && (
							<a
								href={mapsLink.url}
								target="_blank"
								rel="noopener noreferrer"
								title={
									mapsLink.mode === 'coordinates'
										? 'Abrir ubicación exacta en Google Maps'
										: 'Buscar dirección en Google Maps'
								}
								className="border-azul-200 bg-card text-azul hover:bg-azul dark:hover:bg-azul-700 dark:text-azul-300 inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium shadow-xs transition-colors hover:text-white dark:border-slate-700"
							>
								<MapPin className="h-3.5 w-3.5" aria-hidden="true" />
								<span>Google Maps</span>
								<ExternalLink className="h-3 w-3" aria-hidden="true" />
							</a>
						)}
						{canReadMonitoring && (
							<LinkAsButton
								to="/monitoring/location"
								text="Monitoreo"
								color="blanco"
								buttonSize="medium"
								icon={<Icon name="activity" aria-hidden="true" className="h-4 w-4" />}
							/>
						)}
					</div>
				) : undefined
			}
			notFoundTitle="Ubicación no encontrada"
			notFoundMessage="La ubicación solicitada no existe o no está disponible."
		>
			{location && (
				<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
					<div data-tour="location-detail-summary">
						<CardDetail
							title="Ubicación Geográfica y Sitio"
							icon={<Icon name="map" aria-hidden="true" className="h-5 w-5" />}
						>
						<div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
							<DetailItem
								label="Región Administrativa"
								value={
									location.site?.city?.state?.region?.administrativeRegion?.name
								}
							/>
							<DetailItem
								label="Región"
								value={location.site?.city?.state?.region?.name}
							/>
							<DetailItem label="Estado" value={location.site?.city?.state?.name} />
							<DetailItem label="Ciudad" value={location.site?.city?.name} />
							<DetailItem label="Sitio" value={location.site?.name} />
							<DetailItem
								label="Última actualización"
								value={formatDetailDateTime(location.updatedAt)}
							/>
						</div>
						<DetailItem label="Dirección" value={location.site?.address} />
						{mapsLink?.mode === 'coordinates' && mapsLink.coordinatesLabel && (
							<DetailItem
								label="Coordenadas"
								classNameText="font-mono"
								value={mapsLink.coordinatesLabel}
							/>
						)}
						{mapsLink && (
							<div className="pt-2">
								<a
									href={mapsLink.url}
									target="_blank"
									rel="noopener noreferrer"
									className="text-azul dark:text-azul-300 inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
								>
									<MapPin className="h-3.5 w-3.5" aria-hidden="true" />
									<span>
										{mapsLink.mode === 'coordinates'
											? 'Abrir ubicación exacta en Google Maps'
											: 'Buscar dirección en Google Maps'}
									</span>
									<ExternalLink className="h-3 w-3" aria-hidden="true" />
								</a>
							</div>
						)}
						</CardDetail>
					</div>

					<CardDetail
						title="Red y Enlaces ISP"
						icon={<Icon name="wifi" aria-hidden="true" className="h-5 w-5" />}
					>
						<DetailItem
							label="Subnet"
							classNameText="font-mono"
							value={location.subnet ?? 'Sin subnet asignada'}
						/>
						<div className="space-y-1.5 pt-2">
							<p className="text-azul dark:text-azul-300 text-xs font-semibold">
								Proveedores ISP ({location.ispLinks?.length ?? 0})
							</p>
							{location.ispLinks && location.ispLinks.length > 0 ? (
								<div className="flex flex-wrap gap-1.5">
									{location.ispLinks.map(isp => (
										<Badge key={isp.id} variant="neutral" size="md">
											{isp.name}
										</Badge>
									))}
								</div>
							) : (
								<p className="text-muted-foreground text-xs">
									Sin enlaces ISP asociados.
								</p>
							)}
						</div>
					</CardDetail>

					{canReadDevices && (
						<CardDetail
							title={`Equipos en la ubicación (${devicesResponse?.info?.total ?? locationDevices.length})`}
							icon={<Icon name="laptop" aria-hidden="true" className="h-5 w-5" />}
						>
							{isLoadingDevices ? (
								<p className="text-muted-foreground text-xs">Cargando equipos...</p>
							) : locationDevices.length === 0 ? (
								<p className="text-muted-foreground text-xs">
									No hay dispositivos registrados en esta ubicación.
								</p>
							) : (
								<ul className="divide-border divide-y">
									{locationDevices.map(device => (
										<li
											key={device.id}
											className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
										>
											<div className="min-w-0">
												<Link
													to={buildDetailPath('device', device.id)}
													className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
												>
													{resolveDeviceDisplayTitle(device)}
												</Link>
												<p className="text-muted-foreground text-[11px]">
													{[
														device.category?.name,
														device.brand?.name,
														device.model?.name
													]
														.filter(Boolean)
														.join(' · ')}
												</p>
											</div>
											{device.status?.name && (
												<Badge
													variant={resolveDeviceStatusBadgeVariant(
														device.statusId
													)}
													size="sm"
												>
													{device.status.name}
												</Badge>
											)}
										</li>
									))}
								</ul>
							)}
						</CardDetail>
					)}

					{canReadEmployees && (
						<CardDetail
							title={`Personal asignado (${employeesResponse?.info?.total ?? locationEmployees.length})`}
							icon={<Icon name="users" aria-hidden="true" className="h-5 w-5" />}
						>
							{isLoadingEmployees ? (
								<p className="text-muted-foreground text-xs">
									Cargando personal...
								</p>
							) : locationEmployees.length === 0 ? (
								<p className="text-muted-foreground text-xs">
									No hay empleados asociados a esta ubicación.
								</p>
							) : (
								<ul className="divide-border divide-y">
									{locationEmployees.map(emp => (
										<li
											key={emp.id}
											className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
										>
											<div className="min-w-0">
												<Link
													to={buildDetailPath('employee', emp.id)}
													className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
												>
													{resolveEmployeeDisplayName(emp)}
												</Link>
												<p className="text-muted-foreground text-[11px]">
													{[emp.userName, emp.cargo?.name]
														.filter(Boolean)
														.join(' · ')}
												</p>
											</div>
											<Badge
												variant={emp.isStillWorking ? 'success-soft' : 'neutral'}
												size="sm"
											>
												{emp.isStillWorking ? 'Activo' : 'Inactivo'}
											</Badge>
										</li>
									))}
								</ul>
							)}
						</CardDetail>
					)}

					<EntityTodosCard
						entityType="location"
						entityId={location.id}
						entityLabel={displayTitle}
						className="lg:col-span-2"
					/>
				</div>
			)}
		</EntityDetailShell>
	)
}
