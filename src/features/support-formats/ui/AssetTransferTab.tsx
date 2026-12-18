import { use, useState } from 'react'
import { Plus, Printer, RotateCcw, Trash2 } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import { fetchDeviceById } from '../lib/fetchSupportEntities'
import {
	type AssetTransferData,
	type AssetTransferItem,
	buildAssetTransferHtml,
	createEmptyAssetTransferData
} from '../model/buildAssetTransferHtml'

interface TransferInputProps {
	label: string
	value: string
	onChange: (value: string) => void
	placeholder?: string
}

function TransferInput({ label, value, onChange, placeholder }: TransferInputProps) {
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

export function AssetTransferTab() {
	const authContext = use(AuthContext)
	const technician = authContext?.auth?.user?.employee
	const analystDefaults = {
		nombre: technician
			? [technician.name, technician.lastName].filter(Boolean).join(' ')
			: '',
		ci: technician?.cedula !== undefined && technician?.cedula !== null ? String(technician.cedula) : ''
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
			<section className="border-border flex flex-wrap items-end justify-between gap-3 rounded-lg border bg-slate-50/70 p-4 dark:bg-slate-900/60">
				<div className="w-full sm:w-52">
					<TransferInput
						label="Fecha del traslado"
						value={formData.fecha}
						placeholder="DD/MM/YYYY"
						onChange={value => setFormData(prev => ({ ...prev, fecha: value }))}
					/>
				</div>
				<div className="flex flex-wrap gap-2">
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
			</section>

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Centro de Costo que Envía el Activo
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_2fr]">
						<TransferInput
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
						<TransferInput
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

				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Centro de Costo que Recibe el Activo
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_2fr]">
						<TransferInput
							label="Código"
							value={formData.centroCostoRecibe.codigo}
							onChange={value =>
								setFormData(prev => ({
									...prev,
									centroCostoRecibe: { ...prev.centroCostoRecibe, codigo: value }
								}))
							}
						/>
						<TransferInput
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

			<section className="border-border rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
				<label className="flex flex-col gap-1 text-xs">
					<span className="text-azul dark:text-azul-300 font-bold uppercase">
						Observaciones del Traslado (motivo detallado)
					</span>
					<textarea
						rows={2}
						value={formData.observacionesTraslado}
						placeholder="Ej. Jornada de entrega, traslado a agencia, reemplazo..."
						onChange={event =>
							setFormData(prev => ({
								...prev,
								observacionesTraslado: event.target.value
							}))
						}
						className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 transition-colors focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
					/>
				</label>
			</section>

			<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
				<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
					Datos de la Empresa de Transporte (Opcional)
				</h4>
				<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
					<TransferInput
						label="Nº C.I. Responsable"
						value={formData.transporte.ciResponsable}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, ciResponsable: value }
							}))
						}
					/>
					<TransferInput
						label="Nombre Responsable"
						value={formData.transporte.nombreResponsable}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								transporte: { ...prev.transporte, nombreResponsable: value }
							}))
						}
					/>
					<TransferInput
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
						<TransferInput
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
					<TransferInput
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

			<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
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
					<div className="flex flex-wrap gap-2 mb-5.5">
						<button
							type="button"
							disabled={!selectedDeviceId || isAddingDevice}
							onClick={handleAddFromInventory}
							className="border-azul bg-azul hover:bg-azul-900 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-xs font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50"
						>
							<Plus className="h-3.5 w-3.5" />
							{isAddingDevice ? 'Cargando...' : 'Agregar del inventario'}
						</button>
						<button
							type="button"
							onClick={handleAddManualItem}
							className="border-azul text-azul hover:bg-azul dark:border-azul-400 dark:text-azul-300 dark:hover:bg-azul-600 inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-white px-3 py-2 text-xs font-semibold transition-colors hover:text-white dark:bg-slate-800 dark:hover:text-white"
						>
							<Plus className="h-3.5 w-3.5" />
							Ítem manual
						</button>
					</div>
				</div>
				{fetchError && (
					<p className="text-xs text-red-600 dark:text-red-400">{fetchError}</p>
				)}

				<div className="space-y-2">
					{formData.items.length === 0 ? (
						<p className="rounded border border-dashed border-slate-300 bg-white py-4 text-center text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900/70 dark:text-slate-400">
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
									placeholder="Nº Inventario"
									value={item.numeroInventario}
									onChange={event =>
										handleItemChange(idx, 'numeroInventario', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Descripción"
									value={item.descripcion}
									onChange={event =>
										handleItemChange(idx, 'descripcion', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Marca"
									value={item.marca}
									onChange={event =>
										handleItemChange(idx, 'marca', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Modelo"
									value={item.modelo}
									onChange={event =>
										handleItemChange(idx, 'modelo', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Serial"
									value={item.serial}
									onChange={event =>
										handleItemChange(idx, 'serial', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<button
									type="button"
									onClick={() => handleRemoveItem(idx)}
									aria-label="Eliminar ítem"
									className="inline-flex cursor-pointer items-center justify-center rounded border border-red-200 bg-white px-2 py-1 text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50"
								>
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</div>
						))
					)}
				</div>
			</section>

			<section className="grid grid-cols-1 gap-4 md:grid-cols-3">
				<div className="border-border space-y-2 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable que Envía
					</h4>
					<TransferInput
						label="Nombre"
						value={formData.responsableEnvia.nombre}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableEnvia: { ...prev.responsableEnvia, nombre: value }
							}))
						}
					/>
					<TransferInput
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

				<div className="border-border space-y-2 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable que Recibe
					</h4>
					<TransferInput
						label="Nombre"
						value={formData.responsableRecibe.nombre}
						onChange={value =>
							setFormData(prev => ({
								...prev,
								responsableRecibe: { ...prev.responsableRecibe, nombre: value }
							}))
						}
					/>
					<TransferInput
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

				<div className="border-border space-y-2 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Responsable del Transporte
					</h4>
					<TransferInput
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
					<TransferInput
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
