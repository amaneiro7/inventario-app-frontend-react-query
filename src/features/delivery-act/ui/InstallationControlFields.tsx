import { Plus, Trash2 } from 'lucide-react'
import Button, { IconButton } from '@/shared/ui/Button'
import {
	CompactInput,
	CompactTextarea,
	compactFieldControlClass
} from '@/shared/ui/Input/CompactField'
import {
	type InstallationControlData,
	type InstallationControlDeviceRow
} from '../model/buildInstallationControlHtml'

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
				<CompactInput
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
				<CompactInput
					label="Analista responsable"
					value={data.analistaResponsable}
					placeholder="Nombre del analista"
					onChange={value => onChange({ ...data, analistaResponsable: value })}
				/>
				<CompactInput
					label="Fecha firma analista"
					value={data.fechaFirmaAnalista}
					onChange={value => onChange({ ...data, fechaFirmaAnalista: value })}
				/>
				<CompactInput
					label="Fecha firma usuario"
					value={data.fechaFirmaUsuario}
					onChange={value => onChange({ ...data, fechaFirmaUsuario: value })}
				/>
			</div>

			{allowEditEquipmentRows && (
				<section className="border-border bg-surface-subtle rounded-lg border p-3">
					<div className="mb-2 flex items-center justify-between gap-2">
						<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
							Equipos incluidos en la constancia
						</h2>
						<Button
							type="button"
							text="Agregar fila"
							color="blanco"
							size="content"
							buttonSize="small"
							onClick={handleAddRow}
							icon={<Plus className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
					</div>
					<div className="space-y-2">
						{data.equipos.map((row, idx) => (
							<div
								key={idx}
								className="grid grid-cols-2 gap-2 sm:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]"
							>
								<input
									type="text"
									aria-label={`Descripción fila ${idx + 1}`}
									placeholder="Descripción"
									value={row.descripcion}
									onChange={event =>
										handleRowChange(idx, 'descripcion', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Marca fila ${idx + 1}`}
									placeholder="Marca"
									value={row.marca}
									onChange={event =>
										handleRowChange(idx, 'marca', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Modelo fila ${idx + 1}`}
									placeholder="Modelo"
									value={row.modelo}
									onChange={event =>
										handleRowChange(idx, 'modelo', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Serial fila ${idx + 1}`}
									placeholder="Serial"
									value={row.serial}
									onChange={event =>
										handleRowChange(idx, 'serial', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<input
									type="text"
									aria-label={`Activo fila ${idx + 1}`}
									placeholder="Activo"
									value={row.activo}
									onChange={event =>
										handleRowChange(idx, 'activo', event.target.value)
									}
									className={compactFieldControlClass}
								/>
								<IconButton
									label={`Eliminar fila ${idx + 1}`}
									color="blancoRed"
									size="sm"
									onClick={() => handleRemoveRow(idx)}
									icon={<Trash2 className="h-3.5 w-3.5" />}
								/>
							</div>
						))}
					</div>
				</section>
			)}

			<div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Ubicación
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Zona"
							value={data.ubicacion.zona}
							onChange={value => updateUbicacion('zona', value)}
						/>
						<CompactInput
							label="Oficina"
							value={data.ubicacion.oficina}
							onChange={value => updateUbicacion('oficina', value)}
						/>
						<CompactInput
							label="Torres"
							value={data.ubicacion.torres}
							onChange={value => updateUbicacion('torres', value)}
						/>
						<CompactInput
							label="Extensiones"
							value={data.ubicacion.extensiones}
							onChange={value => updateUbicacion('extensiones', value)}
						/>
						<CompactInput
							label="Piso"
							value={data.ubicacion.piso}
							placeholder="Ej. Piso 5"
							onChange={value => updateUbicacion('piso', value)}
						/>
						<CompactInput
							label="Dirección"
							value={data.ubicacion.direccion}
							onChange={value => updateUbicacion('direccion', value)}
						/>
					</div>

					<h3 className="text-azul dark:text-azul-300 pt-2 text-xs font-bold uppercase">
						Datos del Usuario
					</h3>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Nombre"
							value={data.datosUsuario.nombre}
							onChange={value => updateDatosUsuario('nombre', value)}
						/>
						<CompactInput
							label="Cédula"
							value={data.datosUsuario.cedula}
							onChange={value => updateDatosUsuario('cedula', value)}
						/>
						<CompactInput
							label="Vicepresidencia"
							value={data.datosUsuario.vicepresidencia}
							onChange={value => updateDatosUsuario('vicepresidencia', value)}
						/>
						<CompactInput
							label="Gerencia"
							value={data.datosUsuario.gerencia}
							onChange={value => updateDatosUsuario('gerencia', value)}
						/>
						<CompactInput
							label="Extensión"
							value={data.datosUsuario.extension}
							onChange={value => updateDatosUsuario('extension', value)}
						/>
						<CompactInput
							label="Cuenta de Red"
							value={data.datosUsuario.cuentaRed}
							onChange={value => updateDatosUsuario('cuentaRed', value)}
						/>
					</div>
				</section>

				<section className="border-border bg-surface-subtle space-y-3 rounded-lg border p-3.5">
					<h2 className="text-azul dark:text-azul-300 text-xs font-bold uppercase">
						Datos del Equipo
					</h2>
					<div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
						<CompactInput
							label="Memoria RAM"
							value={data.datosEquipo.memoriaRam}
							onChange={value => updateDatosEquipo('memoriaRam', value)}
						/>
						<CompactInput
							label="Capacidad DD"
							value={data.datosEquipo.capacidadDd}
							onChange={value => updateDatosEquipo('capacidadDd', value)}
						/>
						<CompactInput
							label="Dirección IP"
							value={data.datosEquipo.direccionIp}
							onChange={value => updateDatosEquipo('direccionIp', value)}
						/>
						<CompactInput
							label="Mac Address"
							value={data.datosEquipo.macAddress}
							onChange={value => updateDatosEquipo('macAddress', value)}
						/>
						<CompactInput
							label="Sist. Operativo"
							value={data.datosEquipo.sistemaOperativo}
							onChange={value => updateDatosEquipo('sistemaOperativo', value)}
						/>
						<CompactInput
							label="Nombre PC"
							value={data.datosEquipo.nombrePc}
							onChange={value => updateDatosEquipo('nombrePc', value)}
						/>
						<CompactInput
							label="Velocidad PC"
							value={data.datosEquipo.velocidadPc}
							onChange={value => updateDatosEquipo('velocidadPc', value)}
						/>
						<CompactInput
							label="Otros"
							value={data.datosEquipo.otros}
							onChange={value => updateDatosEquipo('otros', value)}
						/>
					</div>

					<CompactTextarea
						label="Observaciones"
						labelClassName="text-azul dark:text-azul-300 font-bold uppercase"
						rows={4}
						value={data.observaciones}
						placeholder="Detalles adicionales de la instalación o accesorios entregados..."
						onChange={value => onChange({ ...data, observaciones: value })}
					/>
				</section>
			</div>
		</div>
	)
}
