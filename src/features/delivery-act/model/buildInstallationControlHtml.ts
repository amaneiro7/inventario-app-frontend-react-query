import bncLogo from '@/shared/assets/bnclogo.png'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { escapeHtml, formatCedulaNumber, formatTodayDDMMYYYY } from '../lib/escapeHtml'

export interface InstallationControlDeviceRow {
	descripcion: string
	marca: string
	modelo: string
	serial: string
	activo: string
}

export interface InstallationControlData {
	fecha: string
	usuarioNombreCompleto: string
	usuarioNombreCorto: string
	cedula: string
	equipos: InstallationControlDeviceRow[]
	ubicacion: {
		zona: string
		oficina: string
		torres: string
		extensiones: string
		piso: string
		direccion: string
	}
	datosUsuario: {
		nombre: string
		cedula: string
		vicepresidencia: string
		gerencia: string
		extension: string
		cuentaRed: string
	}
	datosEquipo: {
		memoriaRam: string
		capacidadDd: string
		direccionIp: string
		macAddress: string
		sistemaOperativo: string
		nombrePc: string
		velocidadPc: string
		otros: string
	}
	observaciones: string
	analistaResponsable: string
	fechaFirmaAnalista: string
	fechaFirmaUsuario: string
}

const formatMemoryRam = (capacity: unknown): string => {
	if (capacity === null || capacity === undefined) return ''
	const raw = String(capacity).trim()
	if (!raw) return ''
	return /(gb|mb|tb)\s*$/i.test(raw) ? raw : `${raw} GB`
}

const formatHardDrive = (capacityName: unknown, typeName: unknown): string => {
	const capRaw = capacityName ? String(capacityName).trim() : ''
	const capFormatted = capRaw
		? /(gb|tb|mb)\s*$/i.test(capRaw)
			? capRaw
			: `${capRaw} GB`
		: ''
	const typeFormatted = typeName ? String(typeName).trim() : ''
	return [capFormatted, typeFormatted].filter(Boolean).join(' ')
}

const extractUnitHierarchy = (
	employee: EmployeeDto
): { vicepresidencia: string; gerencia: string } => {
	const levels = employee.unidad?.full_chain?.levels ?? []
	const unitName = employee.unidad?.name ?? ''

	if (levels.length === 0) {
		return {
			vicepresidencia: '',
			gerencia: unitName
		}
	}

	const vpLevel =
		levels.find(level => /vicepresidencia/i.test(level)) ??
		(levels.length >= 2 ? levels[levels.length - 2] : '')
	const gerenciaLevel =
		levels.find(level => /gerencia/i.test(level)) ??
		unitName ??
		levels[levels.length - 1] ??
		''

	return {
		vicepresidencia: vpLevel,
		gerencia: gerenciaLevel
	}
}

export function buildEquipmentRowsFromDevices(
	devices: DeviceDto[],
	includedDeviceIds?: string[]
): InstallationControlDeviceRow[] {
	const allowedIds = includedDeviceIds ? new Set(includedDeviceIds) : null
	const selectedDevices = allowedIds
		? devices.filter(device => allowedIds.has(device.id))
		: devices

	const selectedIds = new Set(selectedDevices.map(device => device.id))
	const peripheralsByParentId = new Map<string, DeviceDto[]>()
	const primaryDevices: DeviceDto[] = []

	for (const device of selectedDevices) {
		if (device.parentDeviceId && selectedIds.has(device.parentDeviceId)) {
			const list = peripheralsByParentId.get(device.parentDeviceId) ?? []
			list.push(device)
			peripheralsByParentId.set(device.parentDeviceId, list)
		} else {
			primaryDevices.push(device)
		}
	}

	const rows: InstallationControlDeviceRow[] = []

	for (const device of primaryDevices) {
		rows.push({
			descripcion: device.category?.name ?? '',
			marca: device.brand?.name ?? '',
			modelo: device.model?.name ?? '',
			serial: device.serial ?? '',
			activo: device.activo ?? ''
		})

		const children = peripheralsByParentId.get(device.id) ?? []
		for (const child of children) {
			rows.push({
				descripcion: `↳ ${child.category?.name ?? 'Periférico'}`,
				marca: child.brand?.name ?? '',
				modelo: child.model?.name ?? '',
				serial: child.serial ?? '',
				activo: child.activo ?? ''
			})
		}
	}

	return rows
}

export function extractEquipmentSpecsFromDevice(
	device?: DeviceDto
): InstallationControlData['datosEquipo'] {
	const computer = device?.computer
	if (!computer) {
		return {
			memoriaRam: '',
			capacidadDd: '',
			direccionIp: '',
			macAddress: '',
			sistemaOperativo: '',
			nombrePc: '',
			velocidadPc: '',
			otros: ''
		}
	}

	return {
		memoriaRam: formatMemoryRam(computer.memoryRamCapacity),
		capacidadDd: formatHardDrive(computer.hardDriveCapacity?.name, computer.hardDriveType?.name),
		direccionIp: computer.ipAddress ?? '',
		macAddress: computer.macAddress ?? '',
		sistemaOperativo: [computer.operatingSystem?.name, computer.operatingSystemArq?.name]
			.filter(Boolean)
			.join(' '),
		nombrePc: computer.computerName ?? '',
		velocidadPc: computer.processor?.name ?? '',
		otros: ''
	}
}

export function createEmptyInstallationControlData(
	analistaResponsable = ''
): InstallationControlData {
	const today = formatTodayDDMMYYYY()
	return {
		fecha: today,
		usuarioNombreCompleto: '',
		usuarioNombreCorto: '',
		cedula: '',
		equipos: [
			{
				descripcion: '',
				marca: '',
				modelo: '',
				serial: '',
				activo: ''
			}
		],
		ubicacion: {
			zona: '',
			oficina: '',
			torres: '',
			extensiones: '',
			piso: '',
			direccion: ''
		},
		datosUsuario: {
			nombre: '',
			cedula: '',
			vicepresidencia: '',
			gerencia: '',
			extension: '',
			cuentaRed: ''
		},
		datosEquipo: {
			memoriaRam: '',
			capacidadDd: '',
			direccionIp: '',
			macAddress: '',
			sistemaOperativo: '',
			nombrePc: '',
			velocidadPc: '',
			otros: ''
		},
		observaciones: '',
		analistaResponsable,
		fechaFirmaAnalista: today,
		fechaFirmaUsuario: today
	}
}

export function mapEmployeeToInstallationControlData({
	employee,
	deliveredBy = '',
	primaryDeviceId,
	includedDeviceIds
}: {
	employee: EmployeeDto
	deliveredBy?: string
	primaryDeviceId?: string
	includedDeviceIds?: string[]
}): InstallationControlData {
	const today = formatTodayDDMMYYYY()
	const devices = employee.devices ?? []
	const primaryDevice =
		(primaryDeviceId ? devices.find(device => device.id === primaryDeviceId) : undefined) ??
		devices.find(device => Boolean(device.computer)) ??
		devices[0]

	const fullName =
		[employee.name, employee.lastName].filter(Boolean).join(' ') || employee.userName || ''
	const formattedCedula = formatCedulaNumber(employee.cedula)
	const extensions = (employee.extension ?? []).filter(Boolean).join(', ')
	const { vicepresidencia, gerencia } = extractUnitHierarchy(employee)

	const loc = employee.location ?? primaryDevice?.location
	const siteTypeName = loc?.typeOfSite?.name ?? ''
	const isOfficeOrAgency = /agencia|oficina|sucursal/i.test(siteTypeName)
	const oficina = isOfficeOrAgency ? (loc?.name ?? '') : ''
	const torres = isOfficeOrAgency ? '' : (loc?.site?.name ?? loc?.name ?? '')
	const direccion = loc?.site?.address ?? loc?.name ?? ''
	const zona = loc?.site?.city?.state?.region?.name ?? ''

	return {
		fecha: today,
		usuarioNombreCompleto: fullName,
		usuarioNombreCorto: fullName,
		cedula: formattedCedula,
		equipos: buildEquipmentRowsFromDevices(devices, includedDeviceIds),
		ubicacion: {
			zona,
			oficina,
			torres,
			extensiones: extensions,
			piso: '',
			direccion
		},
		datosUsuario: {
			nombre: fullName,
			cedula: formattedCedula,
			vicepresidencia,
			gerencia,
			extension: extensions,
			cuentaRed: (employee.userName ?? '').toUpperCase()
		},
		datosEquipo: extractEquipmentSpecsFromDevice(primaryDevice),
		observaciones: '',
		analistaResponsable: deliveredBy,
		fechaFirmaAnalista: today,
		fechaFirmaUsuario: today
	}
}

export function buildInstallationControlHtml(data: InstallationControlData): string {
	const minRows = 3
	const rows = data.equipos.length > 0 ? [...data.equipos] : []
	while (rows.length < minRows) {
		rows.push({
			descripcion: '',
			marca: '',
			modelo: '',
			serial: '',
			activo: ''
		})
	}

	const equipmentRowsHtml = rows
		.map(
			row => `
			<tr>
				<td class="col-desc">${escapeHtml(row.descripcion)}</td>
				<td>${escapeHtml(row.marca)}</td>
				<td>${escapeHtml(row.modelo)}</td>
				<td>${escapeHtml(row.serial)}</td>
				<td>${escapeHtml(row.activo)}</td>
			</tr>`
		)
		.join('')

	const nombreConstancia = escapeHtml(data.usuarioNombreCompleto || '____________________________')
	const cedulaConstancia = escapeHtml(data.cedula || '____________')

	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8" />
	<title>${escapeHtml(`Control de Instalación de Equipos - ${data.usuarioNombreCorto || 'BNC'}`)}</title>
	<style>
		@page {
			size: letter;
			margin: 14mm 16mm;
		}
		* {
			box-sizing: border-box;
		}
		body {
			font-family: Calibri, 'Segoe UI', Arial, sans-serif;
			color: #111827;
			margin: 0;
			padding: 0;
			font-size: 11px;
			line-height: 1.35;
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
		.top-header {
			display: grid;
			grid-template-columns: 150px 1fr 150px;
			align-items: center;
			gap: 12px;
			margin-bottom: 16px;
		}
		.logo-box img {
			height: 46px;
			width: auto;
			object-fit: contain;
		}
		.doc-title {
			margin: 0;
			text-align: center;
			font-size: 16px;
			font-weight: 700;
			color: #000000;
		}
		.date-box {
			border: 1px solid #9ca3af;
			padding: 6px 10px;
			text-align: center;
			font-size: 11px;
			justify-self: end;
			min-width: 142px;
		}
		.declaration-box {
			border: 1px solid #e5e7eb;
			background: #fafafa;
			padding: 10px 14px;
			margin-bottom: 22px;
			font-size: 11.5px;
			line-height: 1.5;
			text-align: justify;
		}
		.equip-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 22px;
			font-size: 11px;
		}
		.equip-table thead th {
			text-align: center;
			font-weight: 400;
			font-size: 10.5px;
			letter-spacing: 0.02em;
			color: #111827;
			padding: 4px 6px 6px;
			border: none;
			text-transform: uppercase;
		}
		.equip-table tbody tr {
			height: 21px;
			break-inside: avoid;
		}
		.equip-table tbody tr:nth-child(odd) td {
			background: #d9edf7;
		}
		.equip-table tbody tr:nth-child(even) td {
			background: #ffffff;
		}
		.equip-table tbody td {
			padding: 3px 6px;
			text-align: center;
			border: none;
			font-size: 11px;
		}
		.equip-table tbody td.col-desc {
			font-weight: 700;
		}
		.two-col-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 28px;
			align-items: start;
			margin-bottom: 26px;
		}
		.sub-title {
			font-size: 11.5px;
			font-weight: 700;
			font-style: italic;
			margin: 0 0 6px;
			color: #000000;
		}
		.kv-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 20px;
			font-size: 10.5px;
		}
		.kv-table tr {
			break-inside: avoid;
		}
		.kv-table td {
			border: 1px solid #374151;
			padding: 3px 6px;
			vertical-align: middle;
			min-height: 20px;
		}
		.kv-table td.kv-label {
			width: 36%;
			color: #111827;
		}
		.kv-table td.kv-value {
			width: 64%;
			color: #000000;
			word-break: break-word;
		}
		.obs-box {
			border: 1px dotted #4b5563;
			min-height: 62px;
			padding: 6px 8px;
			font-size: 10.5px;
			white-space: pre-wrap;
		}
		.signatures-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 36px;
			margin-top: 16px;
			break-inside: avoid;
		}
		.sig-card-title {
			font-size: 11.5px;
			font-weight: 700;
			font-style: italic;
			margin: 0 0 6px;
		}
		.sig-card {
			border: 1px dotted #4b5563;
			padding: 8px 12px 10px;
			font-size: 11px;
		}
		.sig-line-row {
			margin-bottom: 18px;
		}
		.sig-line-row.firma-row {
			margin-bottom: 24px;
		}
		.sig-line-row.fecha-row {
			margin-bottom: 0;
		}
	</style>
</head>
<body>
	<header class="top-header">
		<div class="logo-box">
			<img src="${escapeHtml(bncLogo)}" alt="Banco Nacional de Crédito" />
		</div>
		<h1 class="doc-title">Control de Instalación de Equipos</h1>
		<div class="date-box">Fecha: ${escapeHtml(data.fecha)}</div>
	</header>

	<section class="declaration-box">
		Yo, <strong>${nombreConstancia}</strong> Cédula de Identidad <strong>No. ${cedulaConstancia}</strong> por medio de la presente hago constar que he recibido el (los) siguiente(s) equipo(s) en perfecto estado que el Banco Nacional de Crédito me asignó para realizar mi trabajo, y me comprometo a mantener el mismo en excelentes condiciones.
	</section>

	<table class="equip-table">
		<thead>
			<tr>
				<th>DESCRIPCIÓN</th>
				<th>MARCA</th>
				<th>MODELO</th>
				<th>SERIAL</th>
				<th>ACTIVO</th>
			</tr>
		</thead>
		<tbody>
			${equipmentRowsHtml}
		</tbody>
	</table>

	<section class="two-col-grid">
		<div>
			<h2 class="sub-title">Ubicación</h2>
			<table class="kv-table">
				<tbody>
					<tr>
						<td class="kv-label">Zona</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.zona)}</td>
					</tr>
					<tr>
						<td class="kv-label">Oficina</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.oficina)}</td>
					</tr>
					<tr>
						<td class="kv-label">Torres</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.torres)}</td>
					</tr>
					<tr>
						<td class="kv-label">Extensiones</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.extensiones)}</td>
					</tr>
					<tr>
						<td class="kv-label">Piso</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.piso)}</td>
					</tr>
					<tr>
						<td class="kv-label">Dirección</td>
						<td class="kv-value">${escapeHtml(data.ubicacion.direccion)}</td>
					</tr>
				</tbody>
			</table>

			<h2 class="sub-title">Datos del Usuario</h2>
			<table class="kv-table" style="margin-bottom: 0;">
				<tbody>
					<tr>
						<td class="kv-label">Nombre:</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.nombre)}</td>
					</tr>
					<tr>
						<td class="kv-label">Cédula</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.cedula)}</td>
					</tr>
					<tr>
						<td class="kv-label">Vicepresidencia:</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.vicepresidencia)}</td>
					</tr>
					<tr>
						<td class="kv-label">Gerencia:</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.gerencia)}</td>
					</tr>
					<tr>
						<td class="kv-label">Extensión:</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.extension)}</td>
					</tr>
					<tr>
						<td class="kv-label">Cuenta de Red:</td>
						<td class="kv-value">${escapeHtml(data.datosUsuario.cuentaRed)}</td>
					</tr>
				</tbody>
			</table>
		</div>

		<div>
			<h2 class="sub-title">Datos del Equipo</h2>
			<table class="kv-table">
				<tbody>
					<tr>
						<td class="kv-label">Memoria RAM:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.memoriaRam)}</td>
					</tr>
					<tr>
						<td class="kv-label">Capacidad DD:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.capacidadDd)}</td>
					</tr>
					<tr>
						<td class="kv-label">Dirección IP:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.direccionIp)}</td>
					</tr>
					<tr>
						<td class="kv-label">Mac Address:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.macAddress)}</td>
					</tr>
					<tr>
						<td class="kv-label">Sist. Operativo:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.sistemaOperativo)}</td>
					</tr>
					<tr>
						<td class="kv-label">Nombre PC:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.nombrePc)}</td>
					</tr>
					<tr>
						<td class="kv-label">Velocidad PC:</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.velocidadPc)}</td>
					</tr>
					<tr>
						<td class="kv-label">Otros</td>
						<td class="kv-value">${escapeHtml(data.datosEquipo.otros)}</td>
					</tr>
				</tbody>
			</table>

			<h2 class="sub-title">Observaciones:</h2>
			<div class="obs-box">${escapeHtml(data.observaciones)}</div>
		</div>
	</section>

	<section class="signatures-grid">
		<div>
			<h3 class="sig-card-title">Analista Responsable</h3>
			<div class="sig-card">
				<div class="sig-line-row">Nombre: ${escapeHtml(data.analistaResponsable)}</div>
				<div class="sig-line-row firma-row">Firma:</div>
				<div class="sig-line-row fecha-row">Fecha: ${escapeHtml(data.fechaFirmaAnalista)}</div>
			</div>
		</div>
		<div>
			<h3 class="sig-card-title">Usuario</h3>
			<div class="sig-card">
				<div class="sig-line-row">Nombre: ${escapeHtml(data.usuarioNombreCorto)}</div>
				<div class="sig-line-row firma-row">Firma:</div>
				<div class="sig-line-row fecha-row">Fecha: ${escapeHtml(data.fechaFirmaUsuario)}</div>
			</div>
		</div>
	</section>
</body>
</html>`
}
