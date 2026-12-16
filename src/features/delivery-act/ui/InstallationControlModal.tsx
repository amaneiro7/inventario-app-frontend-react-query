import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Printer, X } from 'lucide-react'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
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
				className="relative z-10 m-0 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white p-0 shadow-2xl"
			>
				<header className="border-naranja flex items-center justify-between border-b-2 bg-slate-50 px-5 py-3.5">
					<div>
						<h3
							id="installation-control-modal-title"
							className="text-azul text-base font-bold"
						>
							Control de Instalación de Equipos
						</h3>
						<p className="text-xs text-slate-600">
							Verifica o completa los campos antes de generar el formato oficial.
						</p>
					</div>
					<button
						type="button"
						onClick={onClose}
						aria-label="Cerrar modal"
						className="cursor-pointer rounded-md p-1.5 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-800"
					>
						<X className="h-5 w-5" />
					</button>
				</header>

				<div className="flex-1 space-y-5 overflow-y-auto p-5">
					{devices.length > 0 && (
						<section className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
							<div className="flex flex-wrap items-center justify-between gap-3">
								<h4 className="text-azul text-xs font-bold uppercase">
									Equipos asignados al usuario ({includedDeviceIds.length}/
									{devices.length})
								</h4>
								{devices.length > 1 && (
									<label className="flex items-center gap-2 text-xs">
										<span className="font-medium text-slate-700">
											Equipo principal (Datos del Equipo):
										</span>
										<select
											value={primaryDeviceId}
											onChange={event =>
												handlePrimaryDeviceChange(event.target.value)
											}
											className="focus:border-azul rounded border border-slate-300 bg-white px-2 py-1 text-xs focus:outline-hidden"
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
											className="flex cursor-pointer items-center gap-2 rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs hover:bg-slate-50"
										>
											<input
												type="checkbox"
												checked={checked}
												onChange={() => handleToggleDevice(device.id)}
												className="accent-azul h-3.5 w-3.5"
											/>
											<span className="truncate font-medium text-slate-800">
												{device.category?.name ?? 'Equipo'} ·{' '}
												{[device.brand?.name, device.model?.name]
													.filter(Boolean)
													.join(' ')}
											</span>
											<span className="ml-auto shrink-0 text-[11px] text-slate-500">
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

				<footer className="flex items-center justify-end gap-2.5 border-t border-slate-200 bg-slate-50 px-5 py-3">
					<button
						type="button"
						onClick={onClose}
						className="cursor-pointer rounded-md border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
					>
						Cancelar
					</button>
					<button
						type="button"
						onClick={handlePrint}
						className="border-azul bg-azul hover:bg-azul-900 inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
					>
						<Printer className="h-4 w-4 shrink-0" />
						<span>Imprimir / Guardar PDF</span>
					</button>
				</footer>
			</dialog>
		</div>,
		document.body
	)
}
