import bncLogo from '@/shared/assets/bnclogo.png'
import { formatDateToUTC } from '@/shared/lib/utils/formatDateToUTC'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type ShipmentDto } from '@/entities/shipment/domain/dto/Shipment.dto'

const escapeHtml = (value: unknown): string => {
	if (value === null || value === undefined) return ''
	return String(value)
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;')
		.replace(/'/g, '&#39;')
}

const formatIssueDate = (): string => {
	return new Intl.DateTimeFormat('es-VE', {
		dateStyle: 'long',
		timeStyle: 'short'
	}).format(new Date())
}

const BASE_PRINT_STYLES = `
	@page {
		size: letter;
		margin: 14mm;
	}
	* {
		box-sizing: border-box;
	}
	body {
		font-family: 'Segoe UI', Roboto, Arial, sans-serif;
		color: #1e293b;
		margin: 0;
		padding: 0;
		font-size: 11px;
		line-height: 1.45;
		-webkit-print-color-adjust: exact;
		print-color-adjust: exact;
	}
	.header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		border-bottom: 3px solid #fe5101;
		padding-bottom: 12px;
		margin-bottom: 16px;
	}
	.brand {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.brand img {
		height: 44px;
		width: auto;
		object-fit: contain;
	}
	.brand-title {
		margin: 0;
		font-size: 16px;
		font-weight: 700;
		color: #002c61;
	}
	.brand-subtitle {
		margin: 2px 0 0;
		font-size: 11px;
		color: #475569;
	}
	.meta {
		text-align: right;
		font-size: 10px;
		color: #475569;
	}
	.meta strong {
		color: #002c61;
		font-size: 11px;
	}
	.section-title {
		margin: 14px 0 8px;
		font-size: 12px;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: #002c61;
		border-left: 3px solid #fe5101;
		padding-left: 8px;
	}
	.info-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 8px 16px;
		background: #f8fafc;
		border: 1px solid #cbd5e1;
		border-radius: 6px;
		padding: 10px 12px;
		margin-bottom: 14px;
	}
	.info-item {
		font-size: 10.5px;
	}
	.info-label {
		font-weight: 700;
		color: #334155;
		display: block;
		font-size: 9.5px;
		text-transform: uppercase;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		margin-bottom: 14px;
		font-size: 10px;
	}
	thead {
		display: table-header-group;
	}
	th {
		background: #002c61;
		color: #ffffff;
		text-align: left;
		padding: 6px 8px;
		font-weight: 600;
		border: 1px solid #002c61;
	}
	td {
		padding: 6px 8px;
		border: 1px solid #cbd5e1;
		vertical-align: top;
	}
	tr {
		break-inside: avoid;
	}
	tr.child-row td {
		background: #f8fafc;
		color: #334155;
	}
	.child-indent {
		padding-left: 18px;
		font-weight: 600;
		color: #002c61;
	}
	.clause {
		background: #fff7ed;
		border: 1px solid #fed7aa;
		border-radius: 6px;
		padding: 9px 12px;
		font-size: 10px;
		color: #431407;
		margin: 12px 0 22px;
	}
	.signatures {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 32px;
		margin-top: 34px;
		break-inside: avoid;
	}
	.sig-box {
		text-align: center;
		padding-top: 8px;
	}
	.sig-line {
		border-top: 1px solid #334155;
		margin: 34px 12px 6px;
	}
	.sig-role {
		font-weight: 700;
		color: #002c61;
		font-size: 10.5px;
	}
	.sig-name {
		color: #475569;
		font-size: 10px;
	}
	.footer-note {
		margin-top: 18px;
		text-align: center;
		font-size: 9px;
		color: #64748b;
	}
`

const wrapDocument = (title: string, body: string): string => `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8" />
	<title>${escapeHtml(title)}</title>
	<style>${BASE_PRINT_STYLES}</style>
</head>
<body>
	${body}
</body>
</html>`

export function buildEmployeeDeliveryActHtml({
	employee,
	deliveredBy
}: {
	employee: EmployeeDto
	deliveredBy?: string
}): string {
	const fullName = [employee.name, employee.lastName].filter(Boolean).join(' ') || employee.userName
	const cedulaText =
		employee.cedula !== undefined && employee.cedula !== null
			? [employee.nationality, employee.cedula].filter(Boolean).join('-')
			: 'N/A'

	const devices = employee.devices ?? []
	const deviceIds = new Set(devices.map(d => d.id))
	const peripheralsByParentId = new Map<string, DeviceDto[]>()
	const primaryDevices: DeviceDto[] = []

	for (const device of devices) {
		if (device.parentDeviceId && deviceIds.has(device.parentDeviceId)) {
			const list = peripheralsByParentId.get(device.parentDeviceId) ?? []
			list.push(device)
			peripheralsByParentId.set(device.parentDeviceId, list)
		} else {
			primaryDevices.push(device)
		}
	}

	let rowIndex = 0
	const rowsHtml: string[] = []

	for (const device of primaryDevices) {
		rowIndex += 1
		const details = [
			device.location?.name,
			device.computer?.computerName ? `Host: ${device.computer.computerName}` : undefined,
			device.computer?.ipAddress ? `IP: ${device.computer.ipAddress}` : undefined
		]
			.filter(Boolean)
			.join(' · ')

		rowsHtml.push(`
			<tr>
				<td>${rowIndex}</td>
				<td><strong>${escapeHtml(device.category?.name ?? 'N/A')}</strong></td>
				<td>${escapeHtml([device.brand?.name, device.model?.name].filter(Boolean).join(' / ') || 'N/A')}</td>
				<td>${escapeHtml(device.serial || 'Sin serial')}</td>
				<td>${escapeHtml(device.activo || 'Sin activo')}</td>
				<td>${escapeHtml(details || 'N/A')}</td>
			</tr>
		`)

		const children = peripheralsByParentId.get(device.id) ?? []
		for (const child of children) {
			rowIndex += 1
			rowsHtml.push(`
				<tr class="child-row">
					<td>${rowIndex}</td>
					<td class="child-indent">↳ ${escapeHtml(child.category?.name ?? 'Periférico')}</td>
					<td>${escapeHtml([child.brand?.name, child.model?.name].filter(Boolean).join(' / ') || 'N/A')}</td>
					<td>${escapeHtml(child.serial || 'Sin serial')}</td>
					<td>${escapeHtml(child.activo || 'Sin activo')}</td>
					<td>${escapeHtml(child.location?.name || 'Vinculado al equipo principal')}</td>
				</tr>
			`)
		}
	}

	const body = `
		<header class="header">
			<div class="brand">
				<img src="${escapeHtml(bncLogo)}" alt="Logo BNC" />
				<div>
					<h1 class="brand-title">Acta de Asignación y Entrega de Equipos</h1>
					<p class="brand-subtitle">Soporte Técnico e Inventario Tecnológico</p>
				</div>
			</div>
			<div class="meta">
				<div><strong>Emitido:</strong></div>
				<div>${escapeHtml(formatIssueDate())}</div>
				<div><strong>Total equipos:</strong> ${devices.length}</div>
			</div>
		</header>

		<div class="section-title">Datos del Empleado Receptor</div>
		<section class="info-grid">
			<div class="info-item">
				<span class="info-label">Nombre Completo</span>
				${escapeHtml(fullName)}
			</div>
			<div class="info-item">
				<span class="info-label">Usuario de Red</span>
				${escapeHtml(employee.userName || 'N/A')}
			</div>
			<div class="info-item">
				<span class="info-label">Cédula / Código Empleado</span>
				${escapeHtml(cedulaText)}${employee.employeeCode ? ` · Cód. ${escapeHtml(employee.employeeCode)}` : ''}
			</div>
			<div class="info-item">
				<span class="info-label">Cargo</span>
				${escapeHtml(employee.cargo?.name || 'N/A')}
			</div>
			<div class="info-item">
				<span class="info-label">Unidad Organizativa</span>
				${escapeHtml(employee.unidad?.name || 'N/A')}
			</div>
			<div class="info-item">
				<span class="info-label">Ubicación / Correo</span>
				${escapeHtml([employee.location?.name, employee.email].filter(Boolean).join(' · ') || 'N/A')}
			</div>
		</section>

		<div class="section-title">Detalle de Equipos y Periféricos Asignados</div>
		<table>
			<thead>
				<tr>
					<th style="width: 34px;">N°</th>
					<th>Categoría</th>
					<th>Marca / Modelo</th>
					<th>Serial</th>
					<th>Activo</th>
					<th>Ubicación / Detalles</th>
				</tr>
			</thead>
			<tbody>
				${
					rowsHtml.length > 0
						? rowsHtml.join('')
						: '<tr><td colspan="6" style="text-align:center;color:#64748b;">No posee equipos asignados.</td></tr>'
				}
			</tbody>
		</table>

		<div class="clause">
			<strong>Declaración de Resguardo:</strong> El receptor declara recibir los equipos descritos en óptimas condiciones operativas, comprometiéndose a velar por su adecuado uso, resguardo y conservación conforme a las políticas de seguridad e inventario de la institución, y a notificar oportunamente al área de Soporte Técnico ante cualquier falla, traslado o devolución.
		</div>

		<section class="signatures">
			<div class="sig-box">
				<div class="sig-line"></div>
				<div class="sig-role">Entregado por — Soporte Técnico</div>
				<div class="sig-name">${escapeHtml(deliveredBy || 'Especialista de Soporte Técnico')}</div>
			</div>
			<div class="sig-box">
				<div class="sig-line"></div>
				<div class="sig-role">Recibido conforme — Empleado</div>
				<div class="sig-name">${escapeHtml(fullName)}${cedulaText !== 'N/A' ? ` (${escapeHtml(cedulaText)})` : ''}</div>
			</div>
		</section>

		<div class="footer-note">Documento generado desde InventarioApp</div>
	`

	return wrapDocument(`Acta de Entrega - ${fullName}`, body)
}

export function buildShipmentDeliveryActHtml({ shipment }: { shipment: ShipmentDto }): string {
	const sentByName =
		[shipment.fromUser?.employee?.name, shipment.fromUser?.employee?.lastName]
			.filter(Boolean)
			.join(' ') ||
		shipment.fromUser?.employee?.userName ||
		'N/A'

	const receivedByName = shipment.toEmployee
		? [shipment.toEmployee.name, shipment.toEmployee.lastName].filter(Boolean).join(' ')
		: 'Pendiente de recepción'

	const devices = shipment.shipmentDevice ?? []
	const rowsHtml = devices.map((item, idx) => {
		const snap = item.deviceSnapshot
		const specs = [
			snap.computerName ? `Host: ${snap.computerName}` : undefined,
			snap.ipAddress ? `IP: ${snap.ipAddress}` : undefined,
			snap.memoryRamCapacity ? `RAM: ${snap.memoryRamCapacity} GB` : undefined,
			snap.hardDriveCapacity ? `Disco: ${snap.hardDriveCapacity}` : undefined
		]
			.filter(Boolean)
			.join(' · ')

		return `
			<tr>
				<td>${idx + 1}</td>
				<td><strong>${escapeHtml(snap.categoryName || 'N/A')}</strong></td>
				<td>${escapeHtml([snap.brandName, snap.modelName].filter(Boolean).join(' / ') || 'N/A')}</td>
				<td>${escapeHtml(snap.serial || 'Sin serial')}</td>
				<td>${escapeHtml(snap.activo || 'Sin activo')}</td>
				<td>${escapeHtml(snap.status || 'N/A')}</td>
				<td>${escapeHtml(specs || '—')}</td>
			</tr>
		`
	})

	const body = `
		<header class="header">
			<div class="brand">
				<img src="${escapeHtml(bncLogo)}" alt="Logo BNC" />
				<div>
					<h1 class="brand-title">Acta de Traslado y Envío de Equipos</h1>
					<p class="brand-subtitle">Código de envío: ${escapeHtml(shipment.shipmentCode ?? 'N/A')}</p>
				</div>
			</div>
			<div class="meta">
				<div><strong>Emitido:</strong></div>
				<div>${escapeHtml(formatIssueDate())}</div>
				<div><strong>Total equipos:</strong> ${devices.length}</div>
			</div>
		</header>

		<div class="section-title">Información del Traslado</div>
		<section class="info-grid">
			<div class="info-item">
				<span class="info-label">Número de Tracking</span>
				${escapeHtml(shipment.trackingNumber || 'No suministrado')}
			</div>
			<div class="info-item">
				<span class="info-label">Estatus / Motivo</span>
				${escapeHtml(shipment.status || 'N/A')} · ${escapeHtml(shipment.reason || 'N/A')}
			</div>
			<div class="info-item">
				<span class="info-label">Fecha de Envío</span>
				${escapeHtml(shipment.shipmentDate ? formatDateToUTC(shipment.shipmentDate) : 'N/A')}
			</div>
			<div class="info-item">
				<span class="info-label">Fecha de Recepción</span>
				${escapeHtml(shipment.deliveryDate ? formatDateToUTC(shipment.deliveryDate) : 'Pendiente')}
			</div>
			<div class="info-item">
				<span class="info-label">Origen</span>
				${escapeHtml(shipment.originLocation?.name || 'N/A')}${shipment.originLocation?.address ? ` — ${escapeHtml(shipment.originLocation.address)}` : ''}
			</div>
			<div class="info-item">
				<span class="info-label">Destino</span>
				${escapeHtml(shipment.destinationLocation?.name || 'N/A')}${shipment.destinationLocation?.address ? ` — ${escapeHtml(shipment.destinationLocation.address)}` : ''}
			</div>
			<div class="info-item">
				<span class="info-label">Enviado por</span>
				${escapeHtml(sentByName)}
			</div>
			<div class="info-item">
				<span class="info-label">Recibido por</span>
				${escapeHtml(receivedByName)}
			</div>
			<div class="info-item" style="grid-column: span 2;">
				<span class="info-label">Observaciones</span>
				${escapeHtml(shipment.observation || 'Sin observaciones')}
			</div>
		</section>

		<div class="section-title">Dispositivos Incluidos en el Envío</div>
		<table>
			<thead>
				<tr>
					<th style="width: 34px;">N°</th>
					<th>Categoría</th>
					<th>Marca / Modelo</th>
					<th>Serial</th>
					<th>Activo</th>
					<th>Estado</th>
					<th>Especificaciones</th>
				</tr>
			</thead>
			<tbody>
				${
					rowsHtml.length > 0
						? rowsHtml.join('')
						: '<tr><td colspan="7" style="text-align:center;color:#64748b;">No hay dispositivos en este envío.</td></tr>'
				}
			</tbody>
		</table>

		<div class="clause">
			<strong>Conformidad de Traslado:</strong> Las partes confirman la verificación física de los seriales y activos detallados en este documento al momento del despacho y recepción en destino.
		</div>

		<section class="signatures">
			<div class="sig-box">
				<div class="sig-line"></div>
				<div class="sig-role">Despachado por</div>
				<div class="sig-name">${escapeHtml(sentByName)}</div>
			</div>
			<div class="sig-box">
				<div class="sig-line"></div>
				<div class="sig-role">Recibido conforme</div>
				<div class="sig-name">${escapeHtml(receivedByName)}</div>
			</div>
		</section>

		<div class="footer-note">Documento generado desde InventarioApp</div>
	`

	return wrapDocument(`Acta de Envío - ${shipment.shipmentCode ?? shipment.id}`, body)
}
