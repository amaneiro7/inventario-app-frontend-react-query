import { type Dispatch, type SetStateAction } from 'react'
import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { type CapacityAnalysisData } from '../model/buildCapacityAnalysisHtml'
import { SupportFormatSection } from './SupportFormatSection'

interface CapacityHardwareSectionProps {
	formData: CapacityAnalysisData
	onChange: Dispatch<SetStateAction<CapacityAnalysisData>>
}

export function CapacityHardwareSection({ formData, onChange }: CapacityHardwareSectionProps) {
	return (
		<SupportFormatSection title="Información de Equipo Actual">
			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<CompactInput
					label="Modelo"
					value={formData.equipoActual.modelo}
					onChange={value =>
						onChange(prev => ({
							...prev,
							equipoActual: { ...prev.equipoActual, modelo: value }
						}))
					}
				/>
				<CompactInput
					label="Memoria RAM"
					value={formData.equipoActual.memoriaRam}
					onChange={value =>
						onChange(prev => ({
							...prev,
							equipoActual: { ...prev.equipoActual, memoriaRam: value }
						}))
					}
				/>
				<CompactInput
					label="Procesador"
					value={formData.equipoActual.procesador}
					onChange={value =>
						onChange(prev => ({
							...prev,
							equipoActual: { ...prev.equipoActual, procesador: value }
						}))
					}
				/>
				<CompactInput
					label="Disco Duro"
					value={formData.equipoActual.discoDuro}
					onChange={value =>
						onChange(prev => ({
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
							onChange(prev => ({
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
					onChange(prev => ({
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
				onChange={value => onChange(prev => ({ ...prev, recomendacion: value }))}
			/>

			<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
				<CompactInput
					label="Responsable (Nombre)"
					value={formData.responsableNombre}
					onChange={value => onChange(prev => ({ ...prev, responsableNombre: value }))}
				/>
				<CompactInput
					label="Cargo del responsable"
					value={formData.responsableCargo}
					onChange={value => onChange(prev => ({ ...prev, responsableCargo: value }))}
				/>
			</div>
		</SupportFormatSection>
	)
}
