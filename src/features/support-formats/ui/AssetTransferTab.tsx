import { use, useState } from 'react'
import { Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button, { IconButton } from '@/shared/ui/Button'
import {
	CompactInput,
	CompactTextarea,
	compactFieldControlClass
} from '@/shared/ui/Input/CompactField'
import { fetchDeviceById } from '../lib/fetchSupportEntities'
import {
	type AssetTransferData,
	type AssetTransferItem,
	buildAssetTransferHtml,
	createEmptyAssetTransferData
} from '../model/buildAssetTransferHtml'

export function AssetTransferTab() {
	const authContext = use(AuthContext)
	const technician = authContext?.auth?.user?.employee
	const analystDefaults = {
		nombre: technician
			? [technician.name, technician.lastName].filter(Boolean).join(' ')
			: '',
		ci:
			technician?.cedula !== undefined && technician?.cedula !== null
				? String(technician.cedula)
				: ''
	}

	const [selectedDeviceId, setSelectedDeviceId] = useState('')
	const [isAddingDevice, setIsAddingDevice] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<AssetTransferData>(() =>
		createEmptyAssetTransferData(analystDefaults)
	)

	const handleAddFromInventory = async () => {
		if (!selectedDeviceId) return
		setFetchError('')
		setIsAddingDevice(true)
		try {
			const device = await fetchDeviceById(selectedDeviceId)
			const nextNumber = String(formData.items.length + 1).padStart(8, '0')
			const newItem: AssetTransferItem = {
				numeroInventario: device.activo || nextNumber,
				descripcion: device.category?.name ?? '',
				marca: device.brand?.name ?? '',
				modelo: device.model?.name ?? '',
				serial: device.serial ?? ''
			}
			setFormData(prev => ({
				...prev,
				items: [...prev.items, newItem]
			}))
			setSelectedDeviceId('')
		} catch {
			setFetchError('No se pudo obtener el equipo del inventario.')
		} finally {
			setIsAddingDevice(false)
		}
	}

	const handleAddManualItem = () => {
		const nextNumber = String(formData.items.length + 1).padStart(8, '0')
		setFormData(prev => ({
			...prev,
			items: [
				...prev.items,
				{
					numeroInventario: nextNumber,
					descripcion: '',
					marca: '',
					modelo: '',
					serial: ''
				}
			]
		}))
	}

	const handleItemChange = (
		index: number,
		field: keyof AssetTransferItem,
		value: string
	) => {
		setFormData(prev => ({
			...prev,
			items: prev.items.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
		}))
	}

	const handleRemoveItem = (index: number) => {
		setFormData(prev => ({
			...prev,
			items: prev.items.filter((_, idx) => idx !== index)
		}))
	}

	const handleReset = () => {
		setSelectedDeviceId('')
		setFetchError('')
		setFormData(createEmptyAssetTransferData(analystDefaults))
	}

	const handlePrint = () => {
		printHtmlDocument(buildAssetTransferHtml(formData))
	}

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
				<div className="flex flex-wrap gap-2">
					<Button
						type="button"
						text="Limpiar"
						color="outline"
						size="content"
						buttonSize="medium"
						onClick={handleReset}
						icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
					/>
					<Button
						type="button"
						text="Imprimir / Guardar PDF"
						color="primary"
						size="content"
						buttonSize="medium"
						onClick={handlePrint}
						icon={<Printer className="h-4 w-4" aria-hidden="true" />}
					/>
				</div>
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Centro de Costo que Envía el Activo
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_2fr]">
						<CompactInput
							label="Código"
							value={formData.centroCostoEnvia.codigo}
							placeholder="Ej. Soporte Técnico"
							onChange={value =>
								setFormData(prev => ({
									...prev,
									centroCostoEnvia: { ...prev.centroCostoEnvia, codigo: value }
								}))
							}
						/>
						<CompactInput
							label="Nombre"
							value={formData.centroCostoEnvia.nombre}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									centroCostoEnvia: { ...prev.centroCostoEnvia, nombre: value }
								}))
							}
						/>
					</div>
				</section>

				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Centro de Costo que Recibe el Activo
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_2fr]">
						<CompactInput
							label="Código"
							value={formData.centroCostoRecibe.codigo}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									centroCostoRecibe: { ...prev.centroCostoRecibe, codigo: value }
								}))
							}
						/>
						<CompactInput
							label="Nombre"
							value={formData.centroCostoRecibe.nombre}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									centroCostoRecibe: { ...prev.centroCostoRecibe, nombre: value }
								}))
							}
						/>
					</div>
				</section>
			</div>

			<section className="border-border bg-surface-subtle rounded-lg border p-3.5">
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
			</section>

			<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
				<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
					Datos de la Empresa de Transporte (Opcional)
				</h2>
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
			</section>

			<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
				<div className="flex flex-wrap items-end justify-between gap-3">
					<div className="min-w-64 flex-1">
						<DeviceCombobox
							name="transferDeviceId"
							value={selectedDeviceId}
							handleChange={(_name, value) =>
								setSelectedDeviceId(String(value ?? ''))
							}
						/>
					</div>
					<div className="mb-5.5 flex flex-wrap gap-2">
						<Button
							type="button"
							text={isAddingDevice ? 'Cargando...' : 'Agregar del inventario'}
							color="primary"
							size="content"
							buttonSize="medium"
							disabled={!selectedDeviceId || isAddingDevice}
							onClick={handleAddFromInventory}
							icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
						<Button
							type="button"
							text="Ítem manual"
							color="blanco"
							size="content"
							buttonSize="medium"
							onClick={handleAddManualItem}
							icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
					</div>
				</div>
				{fetchError && (
					<Alert variant="destructive" className="py-2">
						<AlertDescription className="text-xs">{fetchError}</AlertDescription>
					</Alert>
				)}

				<div className="space-y-2">
					{formData.items.length === 0 ? (
						<p className="border-border bg-card text-muted-foreground rounded border border-dashed py-4 text-center text-xs">
							Agrega equipos del inventario o ítems manuales (ej. &quot;3 teclados&quot;,
							&quot;3 mouse&quot;). La planilla imprimirá las filas vacías restantes
							automáticamente.
						</p>
					) : (
						formData.items.map((item, idx) => (
							<div
								key={idx}
								className="grid grid-cols-2 gap-2 sm:grid-cols-[0.9fr_1.4fr_1fr_1fr_1.1fr_auto]"
							>
								<input
									type="text"
									aria-label={`Nº Inventario ítem ${idx + 1}`}
									placeholder="Nº Inventario"
									value={item.numeroInventario}
									onChange={event =>
										handleItemChange(idx, 'numeroInventario', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Descripción ítem ${idx + 1}`}
									placeholder="Descripción"
									value={item.descripcion}
									onChange={event =>
										handleItemChange(idx, 'descripcion', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Marca ítem ${idx + 1}`}
									placeholder="Marca"
									value={item.marca}
									onChange={event =>
										handleItemChange(idx, 'marca', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Modelo ítem ${idx + 1}`}
									placeholder="Modelo"
									value={item.modelo}
									onChange={event =>
										handleItemChange(idx, 'modelo', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Serial ítem ${idx + 1}`}
									placeholder="Serial"
									value={item.serial}
									onChange={event =>
										handleItemChange(idx, 'serial', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<IconButton
									label={`Eliminar ítem ${idx + 1}`}
									color="blancoRed"
									size="sm"
									onClick={() => handleRemoveItem(idx)}
									icon={<Trash2 className="h-3.5 w-3.5" />}
								/>
							</div>
						))
					)}
				</div>
			</section>

			<section className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<div className="border-border bg-surface-subtle space-y-2 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable que Envía
					</h2>
					<CompactInput
						label="Nombre"
						value={formData.responsableEnvia.nombre}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableEnvia: { ...prev.responsableEnvia, nombre: value }
							}))
						}
					/>
					<CompactInput
						label="Nº C.I."
						value={formData.responsableEnvia.ci}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableEnvia: { ...prev.responsableEnvia, ci: value }
							}))
						}
					/>
				</div>

				<div className="border-border bg-surface-subtle space-y-2 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable que Recibe
					</h2>
					<CompactInput
						label="Nombre"
						value={formData.responsableRecibe.nombre}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableRecibe: { ...prev.responsableRecibe, nombre: value }
							}))
						}
					/>
					<CompactInput
						label="Nº C.I."
						value={formData.responsableRecibe.ci}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableRecibe: { ...prev.responsableRecibe, ci: value }
							}))
						}
					/>
				</div>

				<div className="border-border bg-surface-subtle space-y-2 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable del Transporte
					</h2>
					<CompactInput
						label="Nombre"
						value={formData.responsableTransporte.nombre}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableTransporte: {
									...prev.responsableTransporte,
									nombre: value
								}
							}))
						}
					/>
					<CompactInput
						label="Nº C.I."
						value={formData.responsableTransporte.ci}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableTransporte: {
									...prev.responsableTransporte,
									ci: value
								}
							}))
						}
					/>
				</div>
			</section>
		</div>
	)
}
