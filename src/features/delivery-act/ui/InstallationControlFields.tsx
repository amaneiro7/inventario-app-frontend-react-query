import { Plus, Trash2 } from 'lucide-react'
import {
	type InstallationControlData,
	type InstallationControlDeviceRow
} from '../model/buildInstallationControlHtml'

interface FieldInputProps {
	label: string
	value: string
	onChange: (value: string) => void
	placeholder?: string
}

function FieldInput({ label, value, onChange, placeholder }: FieldInputProps) {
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

interface InstallationControlFieldsProps {
	data: InstallationControlData
	onChange: (next: InstallationControlData) => void
	allowEditEquipmentRows?: boolean
}

export function InstallationControlFields({
	data,
	onChange,
	allowEditEquipmentRows = false
}: InstallationControlFieldsProps) {
	const updateUbicacion = (
		field: keyof InstallationControlData['ubicacion'],
		value: string
	) => {
		onChange({
			...data,
			ubicacion: {
				...data.ubicacion,
				[field]: value
			}
		})
	}

	const updateDatosUsuario = (
		field: keyof InstallationControlData['datosUsuario'],
		value: string
	) => {
		const nextUsuario = {
			...data.datosUsuario,
			[field]: value
		}
		onChange({
			...data,
			datosUsuario: nextUsuario,
			...(field === 'nombre'
				? { usuarioNombreCompleto: value, usuarioNombreCorto: value }
				: {}),
			...(field === 'cedula' ? { cedula: value } : {})
		})
	}

	const updateDatosEquipo = (
		field: keyof InstallationControlData['datosEquipo'],
		value: string
	) => {
		onChange({
			...data,
			datosEquipo: {
				...data.datosEquipo,
				[field]: value
			}
		})
	}

	const handleRowChange = (
		index: number,
		field: keyof InstallationControlDeviceRow,
		value: string
	) => {
		const nextRows = data.equipos.map((row, idx) =>
			idx === index ? { ...row, [field]: value } : row
		)
		onChange({ ...data, equipos: nextRows })
	}

	const handleAddRow = () => {
		onChange({
			...data,
			equipos: [
				...data.equipos,
				{ descripcion: '', marca: '', modelo: '', serial: '', activo: '' }
			]
		})
	}

	const handleRemoveRow = (index: number) => {
		onChange({
			...data,
			equipos: data.equipos.filter((_, idx) => idx !== index)
		})
	}

	return (
		<div className="space-y-5">
			<div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
				<FieldInput
					label="Fecha del documento"
					value={data.fecha}
					placeholder="DD/MM/YYYY"
					onChange={value =>
						onChange({
							...data,
							fecha: value,
							fechaFirmaAnalista: value,
							fechaFirmaUsuario: value
						})
					}
				/>
				<FieldInput
					label="Analista responsable"
					value={data.analistaResponsable}
					placeholder="Nombre del analista"
					onChange={value => onChange({ ...data, analistaResponsable: value })}
				/>
				<FieldInput
					label="Fecha firma analista"
					value={data.fechaFirmaAnalista}
					onChange={value => onChange({ ...data, fechaFirmaAnalista: value })}
				/>
				<FieldInput
					label="Fecha firma usuario"
					value={data.fechaFirmaUsuario}
					onChange={value => onChange({ ...data, fechaFirmaUsuario: value })}
				/>
			</div>

			{allowEditEquipmentRows && (
				<section className="border-border rounded-lg border bg-slate-50/70 p-3 dark:bg-slate-900/60">
					<div className="mb-2 flex items-center justify-between gap-2">
						<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
							Equipos incluidos en la constancia
						</h4>
						<button
							type="button"
							onClick={handleAddRow}
							className="border-azul text-azul hover:bg-azul dark:border-azul-400 dark:text-azul-300 dark:hover:bg-azul-600 inline-flex cursor-pointer items-center gap-1 rounded border bg-white px-2 py-1 text-xs font-semibold transition-colors hover:text-white dark:bg-slate-800 dark:hover:text-white"
						>
							<Plus className="h-3.5 w-3.5" />
							Agregar fila
						</button>
					</div>
					<div className="space-y-2">
						{data.equipos.map((row, idx) => (
							<div
								key={idx}
								className="grid grid-cols-2 gap-2 sm:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]"
							>
								<input
									type="text"
									placeholder="Descripción"
									value={row.descripcion}
									onChange={event =>
										handleRowChange(idx, 'descripcion', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Marca"
									value={row.marca}
									onChange={event =>
										handleRowChange(idx, 'marca', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Modelo"
									value={row.modelo}
									onChange={event =>
										handleRowChange(idx, 'modelo', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Serial"
									value={row.serial}
									onChange={event =>
										handleRowChange(idx, 'serial', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<input
									type="text"
									placeholder="Activo"
									value={row.activo}
									onChange={event =>
										handleRowChange(idx, 'activo', event.target.value)
									}
									className="rounded border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
								/>
								<button
									type="button"
									onClick={() => handleRemoveRow(idx)}
									aria-label="Eliminar fila"
									className="inline-flex cursor-pointer items-center justify-center rounded border border-red-200 bg-white px-2 py-1 text-red-600 transition-colors hover:bg-red-50 dark:border-red-900/60 dark:bg-slate-900 dark:text-red-400 dark:hover:bg-red-950/50"
								>
									<Trash2 className="h-3.5 w-3.5" />
								</button>
							</div>
						))}
					</div>
				</section>
			)}

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Ubicación
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<FieldInput
							label="Zona"
							value={data.ubicacion.zona}
							onChange={value => updateUbicacion('zona', value)}
						/>
						<FieldInput
							label="Oficina"
							value={data.ubicacion.oficina}
							onChange={value => updateUbicacion('oficina', value)}
						/>
						<FieldInput
							label="Torres"
							value={data.ubicacion.torres}
							onChange={value => updateUbicacion('torres', value)}
						/>
						<FieldInput
							label="Extensiones"
							value={data.ubicacion.extensiones}
							onChange={value => updateUbicacion('extensiones', value)}
						/>
						<FieldInput
							label="Piso"
							value={data.ubicacion.piso}
							placeholder="Ej. Piso 5"
							onChange={value => updateUbicacion('piso', value)}
						/>
						<FieldInput
							label="Dirección"
							value={data.ubicacion.direccion}
							onChange={value => updateUbicacion('direccion', value)}
						/>
					</div>

					<h4 className="text-azul dark:text-azul-300 pt-2 text-xs font-bold uppercase">
						Datos del Usuario
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<FieldInput
							label="Nombre"
							value={data.datosUsuario.nombre}
							onChange={value => updateDatosUsuario('nombre', value)}
						/>
						<FieldInput
							label="Cédula"
							value={data.datosUsuario.cedula}
							onChange={value => updateDatosUsuario('cedula', value)}
						/>
						<FieldInput
							label="Vicepresidencia"
							value={data.datosUsuario.vicepresidencia}
							onChange={value => updateDatosUsuario('vicepresidencia', value)}
						/>
						<FieldInput
							label="Gerencia"
							value={data.datosUsuario.gerencia}
							onChange={value => updateDatosUsuario('gerencia', value)}
						/>
						<FieldInput
							label="Extensión"
							value={data.datosUsuario.extension}
							onChange={value => updateDatosUsuario('extension', value)}
						/>
						<FieldInput
							label="Cuenta de Red"
							value={data.datosUsuario.cuentaRed}
							onChange={value => updateDatosUsuario('cuentaRed', value)}
						/>
					</div>
				</section>

				<section className="border-border space-y-3 rounded-lg border bg-slate-50/70 p-3.5 dark:bg-slate-900/60">
					<h4 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Datos del Equipo
					</h4>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<FieldInput
							label="Memoria RAM"
							value={data.datosEquipo.memoriaRam}
							onChange={value => updateDatosEquipo('memoriaRam', value)}
						/>
						<FieldInput
							label="Capacidad DD"
							value={data.datosEquipo.capacidadDd}
							onChange={value => updateDatosEquipo('capacidadDd', value)}
						/>
						<FieldInput
							label="Dirección IP"
							value={data.datosEquipo.direccionIp}
							onChange={value => updateDatosEquipo('direccionIp', value)}
						/>
						<FieldInput
							label="Mac Address"
							value={data.datosEquipo.macAddress}
							onChange={value => updateDatosEquipo('macAddress', value)}
						/>
						<FieldInput
							label="Sist. Operativo"
							value={data.datosEquipo.sistemaOperativo}
							onChange={value => updateDatosEquipo('sistemaOperativo', value)}
						/>
						<FieldInput
							label="Nombre PC"
							value={data.datosEquipo.nombrePc}
							onChange={value => updateDatosEquipo('nombrePc', value)}
						/>
						<FieldInput
							label="Velocidad PC"
							value={data.datosEquipo.velocidadPc}
							onChange={value => updateDatosEquipo('velocidadPc', value)}
						/>
						<FieldInput
							label="Otros"
							value={data.datosEquipo.otros}
							onChange={value => updateDatosEquipo('otros', value)}
						/>
					</div>

					<label className="flex flex-col gap-1 pt-1 text-xs">
						<span className="text-azul dark:text-azul-300 font-bold uppercase">
							Observaciones
						</span>
						<textarea
							rows={4}
							value={data.observaciones}
							placeholder="Detalles adicionales de la instalación o accesorios entregados..."
							onChange={event =>
								onChange({ ...data, observaciones: event.target.value })
							}
							className="focus:border-azul focus:ring-azul/20 dark:focus:border-azul-400 dark:focus:ring-azul-400/20 w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 transition-colors focus:ring-2 focus:outline-hidden dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
						/>
					</label>
				</section>
			</div>
		</div>
	)
}
