import { Link, useParams } from 'react-router-dom'
import { BasicInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/BasicInformation'
import { ComputerInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/ComputerInformation'
import { EmployeeInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/EmployeeInformation'
import { HardDriveInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/HardDriveInformation'
import { LocationInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/LocationInformation'
import { MonitorInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/MonitorInformation'
import { PrinterInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/PrinterInformation'
import { SoftwareComputerInformation } from '@/entities/devices/devices/infra/ui/DeviceTable/SoftwareComputerInformation'
import { UltraVncConnectButton } from '@/entities/devices/devices/infra/ui/DeviceTable/UltraVncConnectButton'
import { useGetDevice } from '@/entities/devices/devices/infra/hook/useGetDevices'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import {
	buildDetailPath,
	resolveDeviceDisplayTitle,
	resolveDeviceStatusBadgeVariant
} from '@/features/entity-detail/model/detailFormatters'
import { EntityDetailShell } from '@/features/entity-detail/ui/EntityDetailShell'
import { EntityHistoryCard } from '@/features/entity-detail/ui/EntityHistoryCard'
import { DeviceSoftwareCard } from '@/features/software-management/ui/DeviceSoftwareCard'
import { EntityTodosCard } from '@/features/todo-management/ui/EntityTodosCard'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { CardDetail } from '@/shared/ui/DescriptionList/CardDetail'
import { Icon } from '@/shared/ui/icon/Icon'

export default function DeviceDetail() {
	const { id = '' } = useParams<{ id: string }>()
	const { hasPermission } = usePermissionCheck()
	const {
		data: device,
		isLoading,
		isError,
		isNotFound,
		isForbidden,
		errorMessage,
		refetch
	} = useGetDevice({ id })

	const displayTitle = device ? resolveDeviceDisplayTitle(device) : 'Detalle de Dispositivo'
	const canEdit = hasPermission(PERMISSIONS.DEVICES.READ)
	const canViewEmployee = hasPermission(PERMISSIONS.EMPLOYEES.READ)
	const canViewLocation = hasPermission(PERMISSIONS.LOCATIONS.READ)

	return (
		<EntityDetailShell
			seoTitle={device ? `${displayTitle} | Ficha de Equipo` : 'Detalle de Dispositivo'}
			seoDescription="Ficha técnica completa, asignación, ubicación, periféricos e historial de cambios del dispositivo."
			pageTitle={displayTitle}
			breadcrumbs={[{ label: 'Listas', href: '/list' }, { label: 'Equipos', href: '/list/computer' }, displayTitle]}
			entityHeading={displayTitle}
			entitySubtitle={
				device
					? [device.category?.name, device.brand?.name, device.model?.name]
							.filter(Boolean)
							.join(' · ')
					: undefined
			}
			headingIcon="computer"
			badges={
				device && (
					<>
						<Badge variant={resolveDeviceStatusBadgeVariant(device.statusId)} size="md">
							{device.status?.name ?? 'Sin estatus'}
						</Badge>
						{device.serial && (
							<Badge variant="outline" size="md" className="font-mono">
								Serial: {device.serial}
							</Badge>
						)}
						{device.activo && (
							<Badge variant="neutral" size="md" className="font-mono">
								Activo: {device.activo}
							</Badge>
						)}
					</>
				)
			}
			isLoading={isLoading}
			isError={isError}
			isNotFound={!id || isNotFound}
			isForbidden={isForbidden}
			hasData={Boolean(device)}
			onRetry={() => {
				void refetch()
			}}
			backPath="/list/computer"
			backLabel="Volver a equipos"
			editPath={device ? `/form/device/edit/${device.id}` : undefined}
			editState={device ? { device } : undefined}
			canEdit={canEdit}
			extraActions={
				device?.computer ? (
					<UltraVncConnectButton
						ipAddress={device.computer.ipAddress}
						computerName={device.computer.computerName}
						serial={device.serial}
					/>
				) : undefined
			}
			notFoundTitle="Dispositivo no encontrado"
			notFoundMessage="El dispositivo solicitado no existe o no está disponible."
			forbiddenMessage={
				errorMessage ||
				'No tienes permiso para ver este dispositivo porque su categoría está fuera de tu política de acceso.'
			}
		>
			{device && (
				<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
					<BasicInformation device={device} />
					{device.computer && <ComputerInformation device={device} />}
					{device.computer?.operatingSystem && (
						<SoftwareComputerInformation device={device} />
					)}
					{device.model?.modelMonitor && (
						<MonitorInformation modelMonitor={device.model.modelMonitor} />
					)}
					{device.printer && <PrinterInformation device={device} />}
					{device.hardDrive && <HardDriveInformation hardDrive={device.hardDrive} />}

					{device.location && (
						<div className="space-y-2">
							<LocationInformation location={device.location} />
							{canViewLocation && device.locationId && (
								<div className="flex justify-end">
									<LinkAsButton
										to={buildDetailPath('location', device.locationId)}
										text="Ver ficha de ubicación"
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
								</div>
							)}
						</div>
					)}

					{device.employee && (
						<div className="space-y-2">
							<EmployeeInformation employee={device.employee} />
							{canViewEmployee && device.employeeId && (
								<div className="flex justify-end">
									<LinkAsButton
										to={buildDetailPath('employee', device.employeeId)}
										text="Ver ficha del empleado"
										color="blanco"
										buttonSize="small"
										icon={
											<Icon
												name="user"
												aria-hidden="true"
												className="h-3.5 w-3.5"
											/>
										}
									/>
								</div>
							)}
						</div>
					)}

					{(device.parentDevice || (device.peripherals && device.peripherals.length > 0)) && (
						<CardDetail
							title="Vínculos y Periféricos"
							icon={<Icon name="monitorCheck" aria-hidden="true" className="h-5 w-5" />}
						>
							<div className="space-y-4">
								{device.parentDevice && (
									<div className="space-y-1">
										<p className="text-muted-foreground text-xs font-medium">
											Equipo principal
										</p>
										<Link
											to={buildDetailPath('device', device.parentDevice.id)}
											className="text-azul dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
										>
											<span>
												{device.parentDevice.serial || device.parentDevice.id}
											</span>
											{device.parentDevice.category?.name && (
												<Badge variant="outline" size="sm">
													{device.parentDevice.category.name}
												</Badge>
											)}
										</Link>
									</div>
								)}

								{device.peripherals && device.peripherals.length > 0 && (
									<div className="space-y-2">
										<p className="text-muted-foreground text-xs font-medium">
											Periféricos vinculados ({device.peripherals.length})
										</p>
										<ul className="divide-border divide-y">
											{device.peripherals.map(peripheral => (
												<li
													key={peripheral.id}
													className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
												>
													<div>
														<Link
															to={buildDetailPath(
																'device',
																peripheral.id
															)}
															className="text-azul dark:text-azul-300 text-xs font-semibold hover:underline"
														>
															{peripheral.serial || peripheral.id}
														</Link>
														<p className="text-muted-foreground text-[11px]">
															{[
																peripheral.category?.name,
																peripheral.activo
																	? `Activo: ${peripheral.activo}`
																	: undefined
															]
																.filter(Boolean)
																.join(' · ')}
														</p>
													</div>
													{peripheral.status?.name && (
														<Badge variant="outline" size="sm">
															{peripheral.status.name}
														</Badge>
													)}
												</li>
											))}
										</ul>
									</div>
								)}
							</div>
						</CardDetail>
					)}

					<div data-tour="device-software-card">
						<DeviceSoftwareCard deviceId={device.id} />
					</div>

					<EntityTodosCard
						entityType="device"
						entityId={device.id}
						entityLabel={displayTitle}
						className="lg:col-span-2"
					/>

					<EntityHistoryCard history={device.history} className="lg:col-span-2" />
				</div>
			)}
		</EntityDetailShell>
	)
}
