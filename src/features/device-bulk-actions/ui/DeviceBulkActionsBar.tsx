import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, RotateCcw, Truck, X } from 'lucide-react'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { downloadSelectedDevicesCsv } from '../model/exportSelectedDevicesCsv'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface DeviceBulkActionsBarProps {
	selectedCount: number
	selectedDevices: DeviceDto[]
	onClearSelection: () => void
	hasCustomWidths?: boolean
	onResetWidths?: () => void
}

export const DeviceBulkActionsBar = memo(
	({
		selectedCount,
		selectedDevices,
		onClearSelection,
		hasCustomWidths = false,
		onResetWidths
	}: DeviceBulkActionsBarProps) => {
		const navigate = useNavigate()
		const canCreateShipment = useHasPermission(PERMISSIONS.SHIPMENTS.CREATE)

		if (selectedCount === 0 && !hasCustomWidths) {
			return null
		}

		const handleCreateShipment = () => {
			if (selectedDevices.length === 0) return
			navigate('/form/shipment/add', {
				state: {
					preselectedDeviceIds: selectedDevices.map(device => device.id)
				}
			})
		}

		const handleExportCsv = () => {
			downloadSelectedDevicesCsv(selectedDevices)
		}

		if (selectedCount === 0 && hasCustomWidths && onResetWidths) {
			return (
				<div className="mb-1.5 flex justify-end">
					<button
						type="button"
						onClick={onResetWidths}
						className="border-azul-200 text-azul-900 hover:bg-azul-50 inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1 text-xs font-medium shadow-xs transition-colors"
					>
						<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
						Restablecer anchos de columnas
					</button>
				</div>
			)
		}

		return (
			<section
				aria-label="Acciones en lote para equipos seleccionados"
				className="bg-azul-50 border-azul-200 text-azul-950 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs shadow-xs"
			>
				<div className="flex items-center gap-2">
					<span className="bg-azul text-white rounded-full px-2.5 py-0.5 font-semibold">
						{selectedCount} {selectedCount === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-2">
					{canCreateShipment && (
						<button
							type="button"
							onClick={handleCreateShipment}
							className="bg-naranja hover:bg-naranja-700 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold text-white shadow-xs transition-colors"
						>
							<Truck className="h-3.5 w-3.5" aria-hidden="true" />
							Crear envío
						</button>
					)}

					<button
						type="button"
						onClick={handleExportCsv}
						className="bg-azul hover:bg-azul-800 inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 font-semibold text-white shadow-xs transition-colors"
					>
						<Download className="h-3.5 w-3.5" aria-hidden="true" />
						Exportar CSV
					</button>

					{hasCustomWidths && onResetWidths && (
						<button
							type="button"
							onClick={onResetWidths}
							className="border-azul-200 text-azul-900 hover:bg-azul-100 inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-2.5 py-1.5 font-medium transition-colors"
						>
							<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
							Restablecer columnas
						</button>
					)}

					<button
						type="button"
						onClick={onClearSelection}
						className="border-azul-200 text-azul-900 hover:bg-azul-100 inline-flex cursor-pointer items-center gap-1 rounded-md border bg-white px-2.5 py-1.5 font-medium transition-colors"
					>
						<X className="h-3.5 w-3.5" aria-hidden="true" />
						Limpiar
					</button>
				</div>
			</section>
		)
	}
)

DeviceBulkActionsBar.displayName = 'DeviceBulkActionsBar'
