import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X } from 'lucide-react'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import Button, { IconButton } from '@/shared/ui/Button'
import { printHtmlDocument } from '../lib/printHtmlDocument'
import {
	buildEquipmentRowsFromDevices,
	buildInstallationControlHtml,
	extractEquipmentSpecsFromDevice,
	type InstallationControlData,
	mapEmployeeToInstallationControlData
} from '../model/buildInstallationControlHtml'
import { InstallationControlFields } from './InstallationControlFields'

interface InstallationControlModalProps {
	employee: EmployeeDto
	deliveredBy?: string
	onClose: () => void
}

export function InstallationControlModal({
	employee,
	deliveredBy,
	onClose
}: InstallationControlModalProps) {
	const devices = employee.devices ?? []

	const [includedDeviceIds, setIncludedDeviceIds] = useState<string[]>(() =>
		devices.map(device => device.id)
	)
	const [primaryDeviceId, setPrimaryDeviceId] = useState<string>(() => {
		const preferred = devices.find(device => Boolean(device.computer)) ?? devices[0]
		return preferred?.id ?? ''
	})
	const [formData, setFormData] = useState<InstallationControlData>(() =>
		mapEmployeeToInstallationControlData({
			employee,
			deliveredBy
		})
	)

	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				onClose()
			}
		}
		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [onClose])

	const handleToggleDevice = (deviceId: string) => {
		const exists = includedDeviceIds.includes(deviceId)
		const nextIds = exists
			? includedDeviceIds.filter(id => id !== deviceId)
			: [...includedDeviceIds, deviceId]

		setIncludedDeviceIds(nextIds)
		setFormData(prev => ({
			...prev,
			equipos: buildEquipmentRowsFromDevices(devices, nextIds)
		}))
	}

	const handlePrimaryDeviceChange = (deviceId: string) => {
		setPrimaryDeviceId(deviceId)
		const selected = devices.find(device => device.id === deviceId)
		const specs = extractEquipmentSpecsFromDevice(selected)
		setFormData(prev => ({
			...prev,
			datosEquipo: {
				...specs,
				otros: prev.datosEquipo.otros
			}
		}))
	}

	const handlePrint = () => {
		const html = buildInstallationControlHtml(formData)
		printHtmlDocument(html)
		onClose()
	}

	return createPortal(
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4">
			<button
				type="button"
				tabIndex={-1}
				aria-label="Cerrar modal"
				onClick={onClose}
				className="fixed inset-0 cursor-default bg-black/50 backdrop-blur-[1px]"
			/>
			<dialog
				open
				aria-modal="true"
				aria-labelledby="installation-control-modal-title"
				className="border-border bg-card text-card-foreground relative z-10 m-0 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border p-0 shadow-2xl"
			>
				<header className="border-naranja bg-surface-subtle flex items-center justify-between border-b-2 px-5 py-3.5">
					<div>
						<h3
							id="installation-control-modal-title"
							className="text-azul dark:text-azul-300 text-base font-bold"
						>
							Control de Instalación de Equipos
						</h3>
						<p className="text-muted-foreground text-xs">
							Verifica o completa los campos antes de generar el formato oficial.
						</p>
					</div>
					<IconButton
						label="Cerrar modal"
						color="ghost"
						size="sm"
						onClick={onClose}
						icon={<X className="h-5 w-5" />}
					/>
				</header>

				<div className="flex-1 space-y-5 overflow-y-auto p-5">
					{devices.length > 0 && (
						<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
									Equipos asignados al usuario ({includedDeviceIds.length}/
									{devices.length})
								</h4>
								{devices.length > 1 && (
									<label className="flex items-center gap-2 text-xs">
										<span className="text-foreground font-medium">
											Equipo principal (Datos del Equipo):
										</span>
										<select
											value={primaryDeviceId}
											onChange={event =>
												handlePrimaryDeviceChange(event.target.value)
											}
											className="border-input bg-background text-foreground focus:border-azul rounded border px-2 py-1 text-xs focus:outline-hidden"
										>
											{devices.map(device => (
												<option key={device.id} value={device.id}>
													{device.category?.name} —{' '}
													{device.serial || device.activo || device.id}
												</option>
											))}
										</select>
									</label>
								)}
							</div>

							<div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
								{devices.map(device => {
									const checked = includedDeviceIds.includes(device.id)
									return (
										<label
											key={device.id}
											className="border-border bg-card hover:bg-accent/60 flex cursor-pointer items-center gap-2 rounded border px-2.5 py-1.5 text-xs transition-colors"
										>
											<input
												type="checkbox"
												checked={checked}
												onChange={() => handleToggleDevice(device.id)}
												className="accent-azul h-3.5 w-3.5"
											/>
											<span className="text-foreground truncate font-medium">
												{device.category?.name ?? 'Equipo'} ·{' '}
												{[device.brand?.name, device.model?.name]
													.filter(Boolean)
													.join(' ')}
											</span>
											<span className="text-muted-foreground ml-auto shrink-0 text-[11px]">
												{device.serial || device.activo || 'Sin serial'}
											</span>
										</label>
									)
								})}
							</div>
						</section>
					)}

					<InstallationControlFields data={formData} onChange={setFormData} />
				</div>

				<footer className="border-border bg-surface-subtle flex items-center justify-end gap-2.5 border-t px-5 py-3">
					<Button
						type="button"
						text="Cancelar"
						color="outline"
						size="content"
						buttonSize="medium"
						onClick={onClose}
					/>
					<Button
						type="button"
						text="Imprimir / Guardar PDF"
						color="primary"
						size="content"
						buttonSize="medium"
						onClick={handlePrint}
						icon={<Printer className="h-4 w-4 shrink-0" aria-hidden="true" />}
					/>
				</footer>
			</dialog>
		</div>,
		document.body
	)
}
