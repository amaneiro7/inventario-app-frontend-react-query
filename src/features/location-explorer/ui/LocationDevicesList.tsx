import { Eye } from 'lucide-react'
import { GetDeviceIcon } from '@/entities/category/infra/ui/GetDeviceIcon'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { resolveDeviceStatusBadgeVariant } from '@/features/entity-detail/model/detailFormatters'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { Icon } from '@/shared/ui/icon/Icon'
import { PaginationBar } from '@/shared/ui/Pagination/PaginationBar'
import { type LocationTreeNode } from '../model/buildLocationTree'

interface LocationDevicesListProps {
	selectedNode: LocationTreeNode
	devices: DeviceDto[]
	total: number
	totalPages: number
	pageNumber: number
	pageSize: number
	pageSizeOptions: number[]
	isMultiLocationSite: boolean
	isLoading: boolean
	isFetching: boolean
	isError: boolean
	onRetry: () => void
	onViewDetails: (device: DeviceDto) => void
	onPageChange: (nextPage: number) => void
	onPageSizeChange: (nextSize: number) => void
}

export function LocationDevicesList({
	selectedNode,
	devices,
	total,
	totalPages,
	pageNumber,
	pageSize,
	pageSizeOptions,
	isMultiLocationSite,
	isLoading,
	isFetching,
	isError,
	onRetry,
	onViewDetails,
	onPageChange,
	onPageSizeChange
}: LocationDevicesListProps) {
	if (isError) {
		return (
			<Alert variant="destructive">
				<Icon name="alertCircle" aria-hidden="true" className="h-4 w-4" />
				<AlertTitle as="h3">
					Error al consultar los equipos de {selectedNode.label}
				</AlertTitle>
				<AlertDescription className="flex flex-wrap items-center justify-between gap-2">
					<span>No se pudo obtener el inventario para el nodo seleccionado.</span>
					<Button
						type="button"
						color="blancoRed"
						size="content"
						buttonSize="small"
						text="Reintentar"
						onClick={onRetry}
					/>
				</AlertDescription>
			</Alert>
		)
	}

	if (isLoading) {
		return (
			<DetailsBoxWrapper className="gap-2 p-3" aria-label="Cargando equipos">
				{Array.from({ length: 6 }).map((_, index) => (
					<div key={index} className="bg-muted h-12 animate-pulse rounded-lg" />
				))}
			</DetailsBoxWrapper>
		)
	}

	if (devices.length === 0) {
		return (
			<DetailsBoxWrapper className="py-10 text-center">
				<p className="text-muted-foreground text-sm">
					No se encontraron equipos registrados en{' '}
					<strong className="text-foreground">{selectedNode.label}</strong> con los
					filtros actuales.
				</p>
			</DetailsBoxWrapper>
		)
	}

	return (
		<>
			<DetailsBoxWrapper className="gap-2 p-3">
				{isFetching && (
					<output
						className="text-muted-foreground block text-right text-[11px]"
						aria-live="polite"
					>
						Actualizando...
					</output>
				)}
				<ul className="divide-border/60 divide-y">
					{devices.map(device => {
						const hostname =
							device.computer?.computerName ||
							device.serial ||
							device.activo ||
							'Sin hostname'
						const ip = device.computer?.ipAddress || device.printer?.ipAddress

						return (
							<li
								key={device.id}
								className="hover:bg-muted/40 flex flex-wrap items-center justify-between gap-3 rounded-lg px-2.5 py-2 transition-colors"
							>
								<div className="flex min-w-0 flex-1 items-start gap-2.5">
									<div className="text-azul dark:text-azul-300 mt-0.5 shrink-0">
										<GetDeviceIcon categoryName={device.category?.name ?? ''} />
									</div>
									<div className="min-w-0 space-y-0.5">
										<div className="flex flex-wrap items-center gap-2">
											<span className="text-foreground font-mono text-sm font-semibold">
												{hostname}
											</span>
											<Badge
												variant={resolveDeviceStatusBadgeVariant(
													device.statusId
												)}
												size="sm"
											>
												{device.status?.name ?? 'Sin estatus'}
											</Badge>
										</div>
										<div className="text-muted-foreground flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs">
											{device.serial && (
												<span className="font-mono">
													Serial: {device.serial}
												</span>
											)}
											{ip && <span className="font-mono">IP: {ip}</span>}
											{device.employee?.userName && (
												<span>Usuario: {device.employee.userName}</span>
											)}
											{selectedNode.level !== 'location' &&
												device.location?.name && (
													<span>Ubicación: {device.location.name}</span>
												)}
										</div>
									</div>
								</div>

								<div className="shrink-0">
									<Button
										type="button"
										color="blanco"
										size="content"
										buttonSize="small"
										text="Ver detalle"
										aria-label={`Ver detalle de ${hostname}`}
										icon={<Eye className="h-4 w-4" aria-hidden="true" />}
										onClick={() => onViewDetails(device)}
									/>
								</div>
							</li>
						)
					})}
				</ul>
			</DetailsBoxWrapper>

			{!isMultiLocationSite && total > 0 && (
				<PaginationBar
					registerOptions={pageSizeOptions}
					totalPages={totalPages}
					total={total}
					currentPage={pageNumber}
					pageSize={pageSize}
					handlePageClick={({ selected }) => onPageChange(selected + 1)}
					handlePageSize={onPageSizeChange}
				/>
			)}
		</>
	)
}
