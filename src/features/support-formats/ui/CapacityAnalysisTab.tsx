import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import {
	CompactInput,
	CompactTextarea,
	compactFieldControlClass
} from '@/shared/ui/Input/CompactField'
import { useCapacityAnalysisTab } from '../model/useCapacityAnalysisTab'

export function CapacityAnalysisTab() {
	const {
		formData,
		setFormData,
		selectedEmployeeId,
		selectedDeviceId,
		isLoadingLookup,
		fetchError,
		handleSelectEmployee,
		handleSelectDevice,
		handleReset,
		handlePrint
	} = useCapacityAnalysisTab()

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border bg-surface-subtle rounded-lg border p-4">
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
					<div className="mb-5.5 flex flex-wrap gap-2">
						<Button
							type="button"
							text="Limpiar"
							color="outline"
							size="content"
							buttonSize="medium"
							onClick={handleReset}
							icon={<Icon name="rotateCcw" className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
						<Button
							type="button"
							text="Imprimir / Guardar PDF"
							color="primary"
							size="content"
							buttonSize="medium"
							onClick={handlePrint}
							icon={<Icon name="printer" className="h-4 w-4" aria-hidden="true" />}
						/>
					</div>
				</div>
				{fetchError && (
					<Alert variant="destructive" className="mt-2 py-2">
						<AlertDescription className="text-xs">{fetchError}</AlertDescription>
					</Alert>
				)}
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Datos del Usuario
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Nombre"
							value={formData.usuarioNombre}
							onChange={value =>
								setFormData(prev => ({ ...prev, usuarioNombre: value }))
							}
						/>
						<CompactInput
							label="Unidad"
							value={formData.usuarioUnidad}
							placeholder="Ej. Vicepresidencia de Canal POS"
							onChange={value =>
								setFormData(prev => ({ ...prev, usuarioUnidad: value }))
							}
						/>
					</div>

					<h3 className="text-azul dark:text-azul-300 pt-2 text-xs font-bold uppercase">
						Información de la Solicitud
					</h3>
					<div className="border-border bg-card space-y-2 rounded-md border p-3 text-xs">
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
								aria-label="Especificar otros dispositivos"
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
								className={`${compactFieldControlClass} w-auto min-w-44 flex-1 py-1`}
							/>
						</div>
					</div>

					<CompactTextarea
						label="Descripción de la Solicitud"
						rows={3}
						value={formData.descripcionSolicitud}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								descripcionSolicitud: value
							}))
						}
					/>

					<CompactTextarea
						label="Justificación de la Solicitud"
						rows={3}
						value={formData.justificacionSolicitud}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								justificacionSolicitud: value
							}))
						}
					/>
				</section>

				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Información de Equipo Actual
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Modelo"
							value={formData.equipoActual.modelo}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, modelo: value }
								}))
							}
						/>
						<CompactInput
							label="Memoria RAM"
							value={formData.equipoActual.memoriaRam}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, memoriaRam: value }
								}))
							}
						/>
						<CompactInput
							label="Procesador"
							value={formData.equipoActual.procesador}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									equipoActual: { ...prev.equipoActual, procesador: value }
								}))
							}
						/>
						<CompactInput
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
							<CompactInput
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

					<CompactTextarea
						label="Software Instalado"
						rows={3}
						value={formData.equipoActual.softwareInstalado}
						placeholder="Ej. Adobe, iSeries Access para Windows, Paquete Office..."
						onChange={value =>
							setFormData(prev => ({
								...prev,
								equipoActual: {
									...prev.equipoActual,
									softwareInstalado: value
								}
							}))
						}
					/>

					<CompactTextarea
						label="Recomendación"
						rows={3}
						value={formData.recomendacion}
						placeholder="Ej. Se requiere aumentar memoria RAM / migrar equipo..."
						onChange={value => setFormData(prev => ({ ...prev, recomendacion: value }))}
					/>

					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Responsable (Nombre)"
							value={formData.responsableNombre}
							onChange={value =>
								setFormData(prev => ({ ...prev, responsableNombre: value }))
							}
						/>
						<CompactInput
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
