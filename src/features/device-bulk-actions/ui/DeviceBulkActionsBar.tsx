import { memo, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ClipboardList, Copy, Download, Truck, X } from 'lucide-react'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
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
		const canCreateTodoBulk = useHasPermission(PERMISSIONS.TODOS.CREATE_BULK)
		const [copiedSerials, setCopiedSerials] = useState(false)

		useEffect(() => {
			if (!copiedSerials) return
			const timer = setTimeout(() => setCopiedSerials(false), 2000)
			return () => clearTimeout(timer)
		}, [copiedSerials])

		if (selectedCount === 0) {
			return null
		}

		const serialsToCopy = Array.from(
			new Set(
				selectedDevices
					.map(device => device.serial?.trim())
					.filter((serial): serial is string => Boolean(serial))
			)
		)

		const handleCreateShipment = () => {
			if (selectedDevices.length === 0) return
			navigate('/form/shipment/add', {
				state: {
					preselectedDeviceIds: selectedDevices.map(device => device.id)
				}
			})
		}

		const handleCreateTodoBulk = () => {
			if (selectedDevices.length === 0) return
			navigate('/todos?tab=batches', {
				state: {
					openBulkModal: true,
					preselectedDevices: selectedDevices.map(device => ({
						id: device.id,
						categoryId: device.categoryId,
						label:
							[
								device.computer?.computerName || device.serial || device.id,
								device.serial && device.computer?.computerName
									? `(${device.serial})`
									: undefined
							]
								.filter(Boolean)
								.join(' ') || device.id
					}))
				}
			})
		}

		const handleCopySerials = async () => {
			if (serialsToCopy.length === 0 || !navigator.clipboard?.writeText) return
			await navigator.clipboard.writeText(serialsToCopy.join('\n'))
			setCopiedSerials(true)
		}

		const handleExportCsv = () => {
			downloadSelectedDevicesCsv(selectedDevices)
		}

		return (
			<section
				aria-label="Acciones en lote para equipos seleccionados"
				className="fade-in border-azul-800/80 bg-azul-950/95 fixed bottom-5 left-1/2 z-40 flex w-max max-w-[calc(100vw-2rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 rounded-full border px-3 py-2 text-xs text-white shadow-xl backdrop-blur-sm"
			>
				<Badge
					variant="neutral"
					size="md"
					className="border-white/20 bg-white/15 font-semibold whitespace-nowrap text-white"
				>
					{selectedCount}{' '}
					{selectedCount === 1 ? 'equipo seleccionado' : 'equipos seleccionados'}
				</Badge>

				<span aria-hidden="true" className="hidden h-4 w-px bg-white/20 sm:block" />

				<div className="flex flex-wrap items-center gap-1.5">
					{canCreateShipment && (
						<Button
							type="button"
							text="Crear envío"
							color="accent"
							size="content"
							buttonSize="small"
							onClick={handleCreateShipment}
							className="rounded-full font-semibold"
							icon={<Truck className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
					)}

					{canCreateTodoBulk && (
						<Button
							type="button"
							text="Crear tareas (To-Do)"
							color="primary"
							size="content"
							buttonSize="small"
							onClick={handleCreateTodoBulk}
							className="rounded-full font-semibold"
							icon={<ClipboardList className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
					)}

					{serialsToCopy.length > 0 && (
						<Button
							type="button"
							text={copiedSerials ? 'Seriales copiados' : 'Copiar seriales'}
							color="ghost"
							size="content"
							buttonSize="small"
							onClick={handleCopySerials}
							className="rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white"
							icon={
								copiedSerials ? (
									<Check className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
								) : (
									<Copy className="h-3.5 w-3.5" aria-hidden="true" />
								)
							}
						/>
					)}

					<Button
						type="button"
						text="Exportar CSV"
						color="ghost"
						size="content"
						buttonSize="small"
						onClick={handleExportCsv}
						className="rounded-full bg-white/15 text-white hover:bg-white/25 hover:text-white"
						icon={<Download className="h-3.5 w-3.5" aria-hidden="true" />}
					/>

					<Button
						type="button"
						text="Limpiar"
						color="ghost"
						size="content"
						buttonSize="small"
						onClick={onClearSelection}
						className="rounded-full text-white/85 hover:bg-white/15 hover:text-white"
						icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
					/>
				</div>
			</section>
		)
	}
)

DeviceBulkActionsBar.displayName = 'DeviceBulkActionsBar'
