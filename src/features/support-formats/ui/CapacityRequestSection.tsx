import { type Dispatch, type SetStateAction } from 'react'
import {
	CompactInput,
	CompactTextarea,
	compactFieldControlClass
} from '@/shared/ui/Input/CompactField'
import { type CapacityAnalysisData } from '../model/buildCapacityAnalysisHtml'
import { SupportFormatSection } from './SupportFormatSection'

interface CapacityRequestSectionProps {
	formData: CapacityAnalysisData
	onChange: Dispatch<SetStateAction<CapacityAnalysisData>>
}

export function CapacityRequestSection({ formData, onChange }: CapacityRequestSectionProps) {
	return (
		<SupportFormatSection title="Datos del Usuario">
			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<CompactInput
					label="Nombre"
					value={formData.usuarioNombre}
					onChange={value => onChange(prev => ({ ...prev, usuarioNombre: value }))}
				/>
				<CompactInput
					label="Unidad"
					value={formData.usuarioUnidad}
					placeholder="Ej. Vicepresidencia de Canal POS"
					onChange={value => onChange(prev => ({ ...prev, usuarioUnidad: value }))}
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
							onChange(prev => ({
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
							onChange(prev => ({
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
								onChange(prev => ({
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
							onChange(prev => ({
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
					onChange(prev => ({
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
					onChange(prev => ({
						...prev,
						justificacionSolicitud: value
					}))
				}
			/>
		</SupportFormatSection>
	)
}
