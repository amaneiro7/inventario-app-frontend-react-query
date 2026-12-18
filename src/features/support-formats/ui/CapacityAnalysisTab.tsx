import { use, useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import { extractEquipmentSpecsFromDevice } from '@/features/delivery-act/model/buildInstallationControlHtml'
import { fetchDeviceById, fetchEmployeeById } from '../lib/fetchSupportEntities'
import {
	buildCapacityAnalysisHtml,
	type CapacityAnalysisData,
	createEmptyCapacityAnalysisData
} from '../model/buildCapacityAnalysisHtml'

interface CapacityInputProps {
	label: string
	value: string
	onChange: (value: string) => void
	placeholder?: string
}

function CapacityInput({ label, value, onChange, placeholder }: CapacityInputProps) {
	return (
		<label className="flex flex-col gap-1 text-xs">
			<span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
			<input
				type="text"
				value={value}
				placeholder={placeholder}
				onChange={event => onChange(event.target.value)}
				className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 transition-colors focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
			/>
		</label>
	)
}

const mapDeviceToCurrentHardware = (
	device: DeviceDto
): Omit<CapacityAnalysisData['equipoActual'], 'softwareInstalado'> => {
	const specs = extractEquipmentSpecsFromDevice(device)
	return {
		modelo: device.model?.name ?? '',
		memoriaRam: specs.memoriaRam,
		procesador: specs.velocidadPc,
		discoDuro: specs.capacidadDd,
		sistemaOperativo: specs.sistemaOperativo
	}
}

export function CapacityAnalysisTab() {
	const authContext = use(AuthContext)
	const technician = authContext?.auth?.user?.employee
	const analystName = technician
		? [technician.name, technician.lastName].filter(Boolean).join(' ')
		: ''

	const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
	const [selectedDeviceId, setSelectedDeviceId] = useState('')
	const [isLoadingLookup, setIsLoadingLookup] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<CapacityAnalysisData>(() =>
		createEmptyCapacityAnalysisData(analystName)
	)

	const handleSelectEmployee = async (_name: string, value: string | number) => {
		const id = String(value ?? '').trim()
		setSelectedEmployeeId(id)
		setFetchError('')
		if (!id) return

		setIsLoadingLookup(true)
		try {
			const employee = await fetchEmployeeById(id)
			const fullName =
				[employee.name, employee.lastName].filter(Boolean).join(' ') ||
				employee.userName ||
				''
			const unitName = employee.unidad?.name ?? ''
			const primaryDevice =
				(employee.devices ?? []).find(device => Boolean(device.computer)) ??
				(employee.devices ?? [])[0]

			setFormData(prev => ({
				...prev,
				usuarioNombre: fullName,
				usuarioUnidad: unitName,
				...(primaryDevice
					? {
							equipoActual: {
								...prev.equipoActual,
								...mapDeviceToCurrentHardware(primaryDevice)
							}
						}
					: {})
			}))
		} catch {
			setFetchError('No se pudo cargar la información del usuario seleccionado.')
		} finally {
			setIsLoadingLookup(false)
		}
	}

	const handleSelectDevice = async (_name: string, value: string | number) => {
		const id = String(value ?? '').trim()
		setSelectedDeviceId(id)
		setFetchError('')
		if (!id) return

		setIsLoadingLookup(true)
		try {
			const device = await fetchDeviceById(id)
			setFormData(prev => ({
				...prev,
				equipoActual: {
					...prev.equipoActual,
					...mapDeviceToCurrentHardware(device)
				}
			}))
		} catch {
			setFetchError('No se pudo cargar la información del equipo seleccionado.')
		} finally {
			setIsLoadingLookup(false)
		}
	}

	const handleReset = () => {
		setSelectedEmployeeId('')
		setSelectedDeviceId('')
		setFetchError('')
		setFormData(createEmptyCapacityAnalysisData(analystName))
	}

	const handlePrint = () => {
		printHtmlDocument(buildCapacityAnalysisHtml(formData))
	}

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border rounded-lg border bg-slate-50/70 p-4 dark:bg-slate-900/60">
				<div className="grid grid-cols-1 items-end gap-4 lg:grid-cols-[1fr_1fr_auto]">
					<EmployeeCombobox
						name="capacityEmployeeId"
						label="Autocompletar desde usuario"
						value={selectedEmployeeId}
						isLoading={isLoadingLookup}
						handleChange={handleSelectEmployee}
					/>
					<DeviceCombobox
						name="capacityDeviceId"
						value={selectedDeviceId}
						handleChange={handleSelectDevice}
					/>
					<div className="flex flex-wrap gap-2 mb-5.5">
						<button
							type="button"
							onClick={handleReset}
							className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
						>
							<RotateCcw className="h-3.5 w-3.5" />
							Limpiar
						</button>
						<button
							type="button"
							onClick={handlePrint}
							className="border-azul bg-azul hover:bg-azul-900 inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
						>
							<Printer className="h-4 w-4" />
							Imprimir / Guardar PDF
						</button>
					</div>
				</div>
				{fetchError && (
					<p className="mt-2 text-xs text-red-600 dark:text-red-400">{fetchError}</p>
				)}
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Datos del Usuario
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CapacityInput
							label="Nombre"
							value={formData.usuarioNombre}
							onChange={value =>
								setFormData(prev => ({ ...prev, usuarioNombre: value }))
							}
						/>
						<CapacityInput
							label="Unidad"
							value={formData.usuarioUnidad}
							placeholder="Ej. Vicepresidencia de Canal POS"
							onChange={value =>
								setFormData(prev => ({ ...prev, usuarioUnidad: value }))
							}
						/>
					</div>

					<h4 className="text-azul dark:text-azul-300 pt-2 text-xs font-bold uppercase">
						Información de la Solicitud
					</h4>
					<div className="border-border space-y-2 rounded-md border bg-white p-3 text-xs dark:bg-slate-900/70">
						<label className="flex cursor-pointer items-center gap-2">
							<input
								type="checkbox"
								checked={formData.tipoSolicitud.aumentoRam}
								onChange={event =>
									setFormData(prev => ({
										...prev,
										tipoSolicitud: {
											...prev.tipoSolicitud,
											aumentoRam: event.target.checked
										}
									}))
								}
								className="accent-azul h-3.5 w-3.5"
							/>
							<span>Aumento de Memoria RAM</span>
						</label>
						<label className="flex cursor-pointer items-center gap-2">
							<input
								type="checkbox"
								checked={formData.tipoSolicitud.solicitudComputador}
								onChange={event =>
									setFormData(prev => ({
										...prev,
										tipoSolicitud: {
											...prev.tipoSolicitud,
											solicitudComputador: event.target.checked
										}
									}))
								}
								className="accent-azul h-3.5 w-3.5"
							/>
							<span>Solicitud de Computador</span>
						</label>
						<div className="flex flex-wrap items-center gap-2">
							<label className="flex cursor-pointer items-center gap-2">
								<input
									type="checkbox"
									checked={formData.tipoSolicitud.otrosDispositivos}
									onChange={event =>
										setFormData(prev => ({
											...prev,
											tipoSolicitud: {
												...prev.tipoSolicitud,
												otrosDispositivos: event.target.checked
											}
										}))
									}
									className="accent-azul h-3.5 w-3.5"
								/>
								<span>Otros dispositivos (especifique):</span>
							</label>
							<input
								type="text"
								value={formData.tipoSolicitud.otrosEspecificar}
								placeholder="Especifique..."
								onChange={event =>
									setFormData(prev => ({
										...prev,
										tipoSolicitud: {
											...prev.tipoSolicitud,
											otrosEspecificar: event.target.value
										}
									}))
								}
								className="focus:border-azul dark:focus:border-azul-400 min-w-44 flex-1 rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
							/>
						</div>
					</div>

					<label className="flex flex-col gap-1 text-xs">
						<span className="font-medium text-slate-700 dark:text-slate-300">
							Descripción de la Solicitud
						</span>
						<textarea
							rows={3}
							value={formData.descripcionSolicitud}
							onChange={event =>
								setFormData(prev => ({
									...prev,
									descripcionSolicitud: event.target.value
								}))
							}
							className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</label>

					<label className="flex flex-col gap-1 text-xs">
						<span className="font-medium text-slate-700 dark:text-slate-300">
							Justificación de la Solicitud
						</span>
						<textarea
							rows={3}
							value={formData.justificacionSolicitud}
							onChange={event =>
								setFormData(prev => ({
									...prev,
									justificacionSolicitud: event.target.value
								}))
							}
							className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</label>
				</section>

				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Información de Equipo Actual
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CapacityInput
							label="Modelo"
							value={formData.equipoActual.modelo}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, modelo: value }
								}))
							}
						/>
						<CapacityInput
							label="Memoria RAM"
							value={formData.equipoActual.memoriaRam}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, memoriaRam: value }
								}))
							}
						/>
						<CapacityInput
							label="Procesador"
							value={formData.equipoActual.procesador}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, procesador: value }
								}))
							}
						/>
						<CapacityInput
							label="Disco Duro"
							value={formData.equipoActual.discoDuro}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, discoDuro: value }
								}))
							}
						/>
						<div className="sm:col-span-2">
							<CapacityInput
								label="Sistema Operativo"
								value={formData.equipoActual.sistemaOperativo}
								onChange={value =>
									setFormData(prev => ({
										...prev,
										equipoActual: {
											...prev.equipoActual,
											sistemaOperativo: value
										}
									}))
								}
							/>
						</div>
					</div>

					<label className="flex flex-col gap-1 text-xs">
						<span className="font-medium text-slate-700 dark:text-slate-300">
							Software Instalado
						</span>
						<textarea
							rows={3}
							value={formData.equipoActual.softwareInstalado}
							placeholder="Ej. Adobe, iSeries Access para Windows, Paquete Office..."
							onChange={event =>
								setFormData(prev => ({
									...prev,
									equipoActual: {
										...prev.equipoActual,
										softwareInstalado: event.target.value
									}
								}))
							}
							className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</label>

					<label className="flex flex-col gap-1 text-xs">
						<span className="font-medium text-slate-700 dark:text-slate-300">
							Recomendación
						</span>
						<textarea
							rows={3}
							value={formData.recomendacion}
							placeholder="Ej. Se requiere aumentar memoria RAM / migrar equipo..."
							onChange={event =>
								setFormData(prev => ({ ...prev, recomendacion: event.target.value }))
							}
							className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</label>

					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CapacityInput
							label="Responsable (Nombre)"
							value={formData.responsableNombre}
							onChange={value =>
								setFormData(prev => ({ ...prev, responsableNombre: value }))
							}
						/>
						<CapacityInput
							label="Cargo del responsable"
							value={formData.responsableCargo}
							onChange={value =>
								setFormData(prev => ({ ...prev, responsableCargo: value }))
							}
						/>
					</div>
				</section>
			</div>
		</div>
	)
}
