import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Download, Truck, X } from 'lucide-react'
import { PERMISSIONS } from '@/shared/config/permissions'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { downloadSelectedDevicesCsv } from '../model/exportSelectedDevicesCsv'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'

interface DeviceBulkActionsBarProps {
	selectedCount: number
	selectedDevices: DeviceDto[]
	onClearSelection: () => void
}

export const DeviceBulkActionsBar = memo(
	({ selectedCount, selectedDevices, onClearSelection }: DeviceBulkActionsBarProps) => {
		const navigate = useNavigate()
		const canCreateShipment = useHasPermission(PERMISSIONS.SHIPMENTS.CREATE)

		if (selectedCount === 0) {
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

		return (
			<section
				aria-label="Acciones en lote para equipos seleccionados"
				className="fade-in border-azul-800/80 bg-azul-950/95 fixed bottom-5 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs text-white shadow-xl backdrop-blur-sm"
			>
				<span className="rounded-full bg-white/15 px-2.5 py-1 font-semibold whitespace-nowrap text-white">
					{selectedCount}{' '}
					{selectedCount === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}
				</span>

				<span aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:block" />

				<div className="flex flex-wrap items-center gap-1.5">
					{canCreateShipment && (
						<button
							type="button"
							onClick={handleCreateShipment}
							className="bg-naranja hover:bg-naranja-500 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold text-white transition-colors"
						>
							<Truck className="h-3.5 w-3.5" aria-hidden="true" />
							Crear envío
						</button>
					)}

					<button
						type="button"
						onClick={handleExportCsv}
						className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-medium text-white transition-colors hover:bg-white/25"
					>
						<Download className="h-3.5 w-3.5" aria-hidden="true" />
						Exportar CSV
					</button>

					<button
						type="button"
						onClick={onClearSelection}
						className="inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1.5 font-medium text-white/80 transition-colors hover:bg-white/15 hover:text-white"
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
