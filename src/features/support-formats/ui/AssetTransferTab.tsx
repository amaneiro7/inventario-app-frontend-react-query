import { CompactInput, CompactTextarea } from '@/shared/ui/Input/CompactField'
import { useAssetTransferTab } from '../model/useAssetTransferTab'
import { CostCenterCard, ResponsibleCard } from './AssetTransferCards'
import { AssetTransferItemsSection } from './AssetTransferItemsSection'
import { SupportFormatActions } from './SupportFormatActions'
import { SupportFormatSection } from './SupportFormatSection'

export function AssetTransferTab() {
	const {
		isAddingDevice,
		fetchError,
		formData,
		setFormData,
		selectedDeviceId,
		setSelectedDeviceId,
		handleAddFromInventory,
		handleAddManualItem,
		handleItemChange,
		handleRemoveItem,
		handleReset,
		handlePrint
	} = useAssetTransferTab()

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border bg-surface-subtle flex flex-wrap items-end justify-between gap-3 rounded-lg border p-4">
				<div className="w-full sm:w-52">
					<CompactInput
						label="Fecha del traslado"
						value={formData.fecha}
						placeholder="DD/MM/YYYY"
						onChange={value => setFormData(prev => ({ ...prev, fecha: value }))}
					/>
				</div>
				<SupportFormatActions onReset={handleReset} onPrint={handlePrint} />
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<CostCenterCard
					title="Centro de Costo que Envía el Activo"
					value={formData.centroCostoEnvia}
					codePlaceholder="Ej. Soporte Técnico"
					onChange={centroCostoEnvia =>
						setFormData(prev => ({ ...prev, centroCostoEnvia }))
					}
				/>
				<CostCenterCard
					title="Centro de Costo que Recibe el Activo"
					value={formData.centroCostoRecibe}
					onChange={centroCostoRecibe =>
						setFormData(prev => ({ ...prev, centroCostoRecibe }))
					}
				/>
			</div>

			<SupportFormatSection>
				<CompactTextarea
					label="Observaciones del Traslado (motivo detallado)"
					labelClassName="text-azul dark:text-azul-300 font-bold uppercase"
					rows={2}
					value={formData.observacionesTraslado}
					placeholder="Ej. Jornada de entrega, traslado a agencia, reemplazo..."
					onChange={value =>
						setFormData(prev => ({
							...prev,
							observacionesTraslado: value
						}))
					}
				/>
			</SupportFormatSection>

			<SupportFormatSection title="Datos de la Empresa de Transporte (Opcional)">
				<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
					<CompactInput
						label="Nº C.I. Responsable"
						value={formData.transporte.ciResponsable}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, ciResponsable: value }
							}))
						}
					/>
					<CompactInput
						label="Nombre Responsable"
						value={formData.transporte.nombreResponsable}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, nombreResponsable: value }
							}))
						}
					/>
					<CompactInput
						label="Fecha/Hora de Recepción"
						value={formData.transporte.fechaHoraRecepcion}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, fechaHoraRecepcion: value }
							}))
						}
					/>
					<div className="sm:col-span-2">
						<CompactInput
							label="Nombre del Transporte"
							value={formData.transporte.nombreTransporte}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									transporte: { ...prev.transporte, nombreTransporte: value }
								}))
							}
						/>
					</div>
					<CompactInput
						label="Fecha/Hora de Entrega"
						value={formData.transporte.fechaHoraEntrega}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, fechaHoraEntrega: value }
							}))
						}
					/>
				</div>
			</SupportFormatSection>

			<AssetTransferItemsSection
				selectedDeviceId={selectedDeviceId}
				isAddingDevice={isAddingDevice}
				fetchError={fetchError}
				items={formData.items}
				onSelectDevice={setSelectedDeviceId}
				onAddFromInventory={handleAddFromInventory}
				onAddManualItem={handleAddManualItem}
				onItemChange={handleItemChange}
				onRemoveItem={handleRemoveItem}
			/>

			<section className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<ResponsibleCard
					title="Responsable que Envía"
					value={formData.responsableEnvia}
					onChange={responsableEnvia =>
						setFormData(prev => ({ ...prev, responsableEnvia }))
					}
				/>
				<ResponsibleCard
					title="Responsable que Recibe"
					value={formData.responsableRecibe}
					onChange={responsableRecibe =>
						setFormData(prev => ({ ...prev, responsableRecibe }))
					}
				/>
				<ResponsibleCard
					title="Responsable del Transporte"
					value={formData.responsableTransporte}
					onChange={responsableTransporte =>
						setFormData(prev => ({ ...prev, responsableTransporte }))
					}
				/>
			</section>
		</div>
	)
}
