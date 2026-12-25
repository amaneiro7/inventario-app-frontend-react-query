import bncLogo from '@/shared/assets/bnclogo.png'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import {
	escapeHtml,
	formatCedulaNumber,
	formatTodayDDMMYYYY,
	resolveAssetUrl
} from '@/features/delivery-act/lib/escapeHtml'
import printFormatsCssUrl from '@/features/delivery-act/lib/printFormats.css?url'

export interface AssetTransferItem {
	numeroInventario: string
	descripcion: string
	marca: string
	modelo: string
	serial: string
}

export interface AssetTransferData {
	fecha: string
	centroCostoEnvia: {
		codigo: string
		nombre: string
	}
	centroCostoRecibe: {
		codigo: string
		nombre: string
	}
	observacionesTraslado: string
	transporte: {
		ciResponsable: string
		nombreResponsable: string
		fechaHoraRecepcion: string
		nombreTransporte: string
		fechaHoraEntrega: string
	}
	items: AssetTransferItem[]
	responsableEnvia: {
		nombre: string
		ci: string
	}
	responsableRecibe: {
		nombre: string
		ci: string
	}
	responsableTransporte: {
		nombre: string
		ci: string
	}
}

const splitDateParts = (fecha: string): { day: string; month: string; year: string } => {
	const match = fecha.trim().match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/)
	if (match) {
		return {
			day: match[1].padStart(2, '0'),
			month: match[2].padStart(2, '0'),
			year: match[3]
		}
	}
	const now = new Date()
	return {
		day: String(now.getDate()).padStart(2, '0'),
		month: String(now.getMonth() + 1).padStart(2, '0'),
		year: String(now.getFullYear())
	}
}

export function mapDeviceToAssetTransferItem(
	device: DeviceDto,
	itemIndex: number
): AssetTransferItem {
	const nextNumber = String(itemIndex + 1).padStart(8, '0')
	return {
		numeroInventario: device.activo || nextNumber,
		descripcion: device.category?.name ?? '',
		marca: device.brand?.name ?? '',
		modelo: device.model?.name ?? '',
		serial: device.serial ?? ''
	}
}

export function createEmptyAssetTransferData(analyst?: {
	nombre?: string
	ci?: string
}): AssetTransferData {
	const analystName = analyst?.nombre ?? ''
	const analystCi = formatCedulaNumber(analyst?.ci)
	return {
		fecha: formatTodayDDMMYYYY(),
		centroCostoEnvia: {
			codigo: '',
			nombre: analystName
		},
		centroCostoRecibe: {
			codigo: '',
			nombre: ''
		},
		observacionesTraslado: '',
		transporte: {
			ciResponsable: '',
			nombreResponsable: '',
			fechaHoraRecepcion: '',
			nombreTransporte: '',
			fechaHoraEntrega: ''
		},
		items: [],
		responsableEnvia: {
			nombre: analystName,
			ci: analystCi
		},
		responsableRecibe: {
			nombre: '',
			ci: ''
		},
		responsableTransporte: {
			nombre: '',
			ci: ''
		}
	}
}

export function buildAssetTransferHtml(data: AssetTransferData): string {
	const { day, month, year } = splitDateParts(data.fecha)
	const minRows = 18
	const paddedItems = [...data.items]
	while (paddedItems.length < minRows) {
		paddedItems.push({
			numeroInventario: '',
			descripcion: '',
			marca: '',
			modelo: '',
			serial: ''
		})
	}

	const rowsHtml = paddedItems
		.map((item, idx) => {
			const autoCode =
				item.numeroInventario ||
				(item.descripcion || item.serial ? String(idx + 1).padStart(8, '0') : '')
			return `
			<tr>
				<td>${escapeHtml(autoCode)}</td>
				<td>${escapeHtml(item.descripcion)}</td>
				<td>${escapeHtml(item.marca)}</td>
				<td>${escapeHtml(item.modelo)}</td>
				<td>${escapeHtml(item.serial)}</td>
			</tr>`
		})
		.join('')

	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8" />
	<title>${escapeHtml(`Traslado de Activos - ${data.fecha}`)}</title>
	<link rel="stylesheet" href="${escapeHtml(resolveAssetUrl(printFormatsCssUrl))}" />
</head>
<body class="print-transfer">
	<div class="logo-row">
		<img src="${escapeHtml(resolveAssetUrl(bncLogo))}" alt="Banco Nacional de Crédito" />
	</div>

	<h1 class="title">TRASLADO DE ACTIVOS</h1>

	<div class="date-row">
		<span class="date-label">FECHA:</span>
		<div class="date-boxes">
			<span>${escapeHtml(day)}</span>
			<span>${escapeHtml(month)}</span>
			<span>${escapeHtml(year)}</span>
		</div>
	</div>

	<section class="cost-center-grid">
		<div class="box-frame">
			<div class="box-header">CENTRO DE COSTO QUE ENVÍA EL ACTIVO</div>
			<div class="cc-body">
				<div class="cc-cell">
					<span class="mini-label">COD.:</span>
					<div class="cell-value">${escapeHtml(data.centroCostoEnvia.codigo)}</div>
				</div>
				<div class="cc-cell">
					<span class="mini-label">NOMBRE:</span>
					<div class="cell-value">${escapeHtml(data.centroCostoEnvia.nombre)}</div>
				</div>
			</div>
		</div>
		<div class="box-frame">
			<div class="box-header">CENTRO DE COSTO QUE RECIBE EL ACTIVO</div>
			<div class="cc-body">
				<div class="cc-cell">
					<span class="mini-label">COD.:</span>
					<div class="cell-value">${escapeHtml(data.centroCostoRecibe.codigo)}</div>
				</div>
				<div class="cc-cell">
					<span class="mini-label">NOMBRE:</span>
					<div class="cell-value">${escapeHtml(data.centroCostoRecibe.nombre)}</div>
				</div>
			</div>
		</div>
	</section>

	<section class="obs-frame">
		<span class="mini-label">OBSERVACIONES DEL TRASLADO (Especificar en forma detallada el motivo del traslado):</span>
		<div class="obs-text">${escapeHtml(data.observacionesTraslado)}</div>
	</section>

	<table class="transport-table">
		<thead>
			<tr>
				<th colspan="3">DATOS DE LA EMPRESA DE TRANSPORTE</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="w-22">
					<span class="mini-label">Nº C.I. RESPONSABLE:</span>
					<div class="cell-value">${escapeHtml(data.transporte.ciResponsable)}</div>
				</td>
				<td class="w-40">
					<span class="mini-label">NOMBRE RESPONSABLE:</span>
					<div class="cell-value">${escapeHtml(data.transporte.nombreResponsable)}</div>
				</td>
				<td class="w-38">
					<span class="mini-label">FECHA/HORA DE RECEPCIÓN:</span>
					<div class="cell-value">${escapeHtml(data.transporte.fechaHoraRecepcion)}</div>
				</td>
			</tr>
			<tr>
				<td colspan="2">
					<span class="mini-label">NOMBRE DEL TRANSPORTE:</span>
					<div class="cell-value">${escapeHtml(data.transporte.nombreTransporte)}</div>
				</td>
				<td>
					<span class="mini-label">FECHA/HORA DE ENTREGA:</span>
					<div class="cell-value">${escapeHtml(data.transporte.fechaHoraEntrega)}</div>
				</td>
			</tr>
		</tbody>
	</table>

	<table class="items-table">
		<thead>
			<tr>
				<th class="col-inv">Nº INVENTARIO</th>
				<th class="col-desc">DESCRIPCION</th>
				<th class="col-brand">MARCA</th>
				<th class="col-model">MODELO</th>
				<th class="col-serial">SERIAL</th>
			</tr>
		</thead>
		<tbody>
			${rowsHtml}
		</tbody>
	</table>

	<table class="signatures-table">
		<thead>
			<tr>
				<th>RESPONSABLE QUE ENVÍA</th>
				<th>RESPONSABLE QUE RECIBE</th>
				<th>RESPONSABLE DEL TRANSPORTE</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td>
					<div class="sig-field">NOMBRE:<br />${escapeHtml(data.responsableEnvia.nombre)}</div>
					<div class="sig-field-last">Nº C.I.:<br />${escapeHtml(data.responsableEnvia.ci)}</div>
				</td>
				<td>
					<div class="sig-field">NOMBRE:<br />${escapeHtml(data.responsableRecibe.nombre)}</div>
					<div class="sig-field-last">Nº C.I.:<br />${escapeHtml(data.responsableRecibe.ci)}</div>
				</td>
				<td>
					<div class="sig-field">NOMBRE:<br />${escapeHtml(data.responsableTransporte.nombre)}</div>
					<div class="sig-field-last">Nº C.I.:<br />${escapeHtml(data.responsableTransporte.ci)}</div>
				</td>
			</tr>
		</tbody>
	</table>

	<div class="copies-note">
		Original: Dependencia que Envía &nbsp;/&nbsp; 1º Copia: Gerencia de Seguridad &nbsp;/&nbsp; 2º Copia: Dependencia Receptora &nbsp;/&nbsp; 3º Copia: Transporte
	</div>
</body>
</html>`
}
