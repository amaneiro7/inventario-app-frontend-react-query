import { Link } from 'react-router-dom'
import { ExternalLink, Link2, Monitor } from 'lucide-react'
import { PrintDeliveryActButton } from '@/features/delivery-act/ui/PrintDeliveryActButton'
import { InfoBox } from '@/shared/ui/InfoBox/InfoBox'
import { InfoBoxText } from '@/shared/ui/InfoBox/InfoBoxText'
import { InfoBoxTitle } from '@/shared/ui/InfoBox/InfoBoxTitle'
import Typography from '@/shared/ui/Typography'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'

interface AsignDevicesProps {
	data: EmployeeDto | undefined
}

export const AsignDevices = ({ data }: AsignDevicesProps) => {
	const devices = data?.devices ?? []
	const deviceIds = new Set(devices.map(device => device.id))
	const peripheralsByParentId = new Map<string, DeviceDto[]>()
	const primaryDevices: DeviceDto[] = []

	for (const device of devices) {
		if (device.parentDeviceId && deviceIds.has(device.parentDeviceId)) {
			const list = peripheralsByParentId.get(device.parentDeviceId) ?? []
			list.push(device)
			peripheralsByParentId.set(device.parentDeviceId, list)
		} else {
			primaryDevices.push(device)
		}
	}

	return (
		<div>
			<div className="border-border rounded-lg border p-6 pt-4 sm:p-8 sm:pt-4">
				<div className="mb-4 flex flex-wrap items-start justify-between gap-4">
					<div>
						<Typography color="azul" variant="h5" className="dark:text-azul-300">
							Información de dispositivos asignados
						</Typography>
						<Typography color="gris" option="small" variant="p">
							Para el usuario: <strong>{data?.userName}</strong>
						</Typography>
						<Typography color="gris" option="small" variant="p">
							Nombre completo:{' '}
							<strong>
								{data?.name} {data?.lastName}
							</strong>
						</Typography>
						<Typography color="gris" option="small" variant="p">
							Unidad Organizativa: <strong>{data?.unidad?.name}</strong>
						</Typography>
					</div>
					{data && devices.length > 0 && (
						<PrintDeliveryActButton type="employee" employee={data} />
					)}
				</div>

				{devices.length === 0 ? (
					<Typography color="gris" variant="p">
						No hay dispositivos asignados actualmente.
					</Typography>
				) : (
					<div className="flex flex-row flex-wrap gap-8">
						{primaryDevices.map(
							({
								id,
								category,
								brand,
								serial,
								model,
								location,
								computer,
								parentDeviceId
							}) => {
								const attachedPeripherals = peripheralsByParentId.get(id) ?? []

								return (
									<InfoBox key={id}>
										<InfoBoxTitle
											title={category.name}
											url={`/form/device/edit/${id}`}
										/>
										<InfoBoxText desc="Marca" text={brand.name} />
										<InfoBoxText desc="Model" text={model.name} />
										<InfoBoxText desc="Serial" text={serial ?? 'Sin serial'} />
										<InfoBoxText desc="Ubicación" text={location.name} />
										{computer && (
											<InfoBoxText
												desc="Dirección IP"
												text={computer.ipAddress ?? 'Sin IP'}
											/>
										)}

										{parentDeviceId && (
											<div className="border-border mt-2 border-t pt-2">
												<Link
													to={`/form/device/edit/${parentDeviceId}`}
													className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs font-medium hover:underline"
												>
													<Link2 className="h-3.5 w-3.5 shrink-0" />
													<span>Ver equipo principal</span>
													<ExternalLink className="h-3 w-3 shrink-0" />
												</Link>
											</div>
										)}

										{attachedPeripherals.length > 0 && (
											<div className="border-border mt-2 border-t pt-2">
												<p className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-700 dark:text-slate-300">
													<Monitor className="text-azul dark:text-azul-300 h-3.5 w-3.5 shrink-0" />
													<span>
														Periféricos vinculados ({attachedPeripherals.length})
													</span>
												</p>
												<ul className="space-y-1">
													{attachedPeripherals.map(peripheral => (
														<li key={peripheral.id}>
															<Link
																to={`/form/device/edit/${peripheral.id}`}
																className="text-azul dark:text-azul-300 inline-flex items-center gap-1 text-xs hover:underline"
															>
																<span>
																	{peripheral.category.name}:{' '}
																	{peripheral.serial ?? 'Sin serial'}
																</span>
																<ExternalLink className="h-3 w-3 shrink-0" />
															</Link>
														</li>
													))}
												</ul>
											</div>
										)}
									</InfoBox>
								)
							}
						)}
					</div>
				)}
			</div>
		</div>
	)
}
