import bncLogo from '@/shared/assets/bnclogo.png'
import {
	escapeHtml,
	formatCedulaNumber,
	formatTodayDDMMYYYY
} from '@/features/delivery-act/lib/escapeHtml'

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
	<style>
		@page {
			size: letter;
			margin: 12mm 14mm;
		}
		* {
			box-sizing: border-box;
		}
		body {
			font-family: Verdana, Arial, sans-serif;
			color: #000000;
			margin: 0;
			padding: 0;
			font-size: 9.5px;
			line-height: 1.3;
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
		.logo-row {
			margin-bottom: 4px;
		}
		.logo-row img {
			height: 36px;
			width: auto;
			object-fit: contain;
		}
		.title {
			text-align: center;
			font-size: 14px;
			font-weight: 700;
			margin: 0 0 8px;
			letter-spacing: 0.03em;
		}
		.date-row {
			display: flex;
			justify-content: flex-end;
			align-items: center;
			gap: 8px;
			margin-bottom: 8px;
		}
		.date-label {
			font-size: 9.5px;
			font-weight: 400;
		}
		.date-boxes {
			display: inline-grid;
			grid-template-columns: 32px 32px 52px;
			border: 1.5px solid #000000;
		}
		.date-boxes span {
			text-align: center;
			font-weight: 700;
			font-size: 10px;
			padding: 2px 4px;
		}
		.date-boxes span + span {
			border-left: 1px solid #000000;
		}
		.cost-center-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 10px;
			margin-bottom: 8px;
		}
		.box-frame {
			border: 1.5px solid #000000;
		}
		.box-header {
			border-bottom: 1.5px solid #000000;
			text-align: center;
			font-weight: 700;
			font-size: 9.5px;
			padding: 3px 6px;
			text-transform: uppercase;
		}
		.cc-body {
			display: grid;
			grid-template-columns: 1.1fr 2fr;
			min-height: 30px;
		}
		.cc-cell {
			padding: 2px 5px;
			font-size: 9px;
		}
		.cc-cell + .cc-cell {
			border-left: 1px solid #000000;
		}
		.mini-label {
			display: block;
			font-size: 7.5px;
			margin-bottom: 2px;
			text-transform: uppercase;
		}
		.cell-value {
			font-size: 10px;
			word-break: break-word;
		}
		.obs-frame {
			border: 1.5px solid #000000;
			padding: 3px 6px 5px;
			min-height: 44px;
			margin-bottom: 8px;
		}
		.obs-text {
			margin-top: 6px;
			font-size: 10px;
			white-space: pre-wrap;
		}
		.transport-table {
			width: 100%;
			border-collapse: collapse;
			border: 1.5px solid #000000;
			margin-bottom: 8px;
		}
		.transport-table th {
			border-bottom: 1.5px solid #000000;
			padding: 3px 6px;
			font-size: 9.5px;
			font-weight: 700;
			text-align: center;
			text-transform: uppercase;
		}
		.transport-table td {
			border: 1px solid #000000;
			padding: 2px 5px;
			vertical-align: top;
			min-height: 24px;
		}
		.items-table {
			width: 100%;
			border-collapse: collapse;
			border: 1.5px solid #000000;
			margin-bottom: 10px;
		}
		.items-table th {
			border: 1.5px solid #000000;
			padding: 4px 5px;
			font-size: 9.5px;
			font-weight: 700;
			text-align: center;
			text-transform: uppercase;
		}
		.items-table td {
			border: 1px solid #000000;
			padding: 2px 6px;
			height: 18px;
			text-align: center;
			font-size: 9.5px;
		}
		.items-table tr {
			break-inside: avoid;
		}
		.signatures-table {
			width: 100%;
			border-collapse: collapse;
			border: 1.5px solid #000000;
			margin-bottom: 6px;
			break-inside: avoid;
		}
		.signatures-table th {
			border: 1.5px solid #000000;
			padding: 3px 6px;
			font-size: 9px;
			font-weight: 700;
			text-align: center;
			text-transform: uppercase;
			width: 33.33%;
		}
		.signatures-table td {
			border: 1.5px solid #000000;
			padding: 3px 6px;
			vertical-align: top;
			height: 52px;
			font-size: 8.5px;
		}
		.sig-field {
			margin-bottom: 10px;
		}
		.sig-field-last {
			margin-bottom: 0;
		}
		.copies-note {
			font-size: 8.5px;
			color: #111827;
		}
	</style>
</head>
<body>
	<div class="logo-row">
		<img src="${escapeHtml(bncLogo)}" alt="Banco Nacional de Crédito" />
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
				<td style="width: 22%;">
					<span class="mini-label">Nº C.I. RESPONSABLE:</span>
					<div class="cell-value">${escapeHtml(data.transporte.ciResponsable)}</div>
				</td>
				<td style="width: 40%;">
					<span class="mini-label">NOMBRE RESPONSABLE:</span>
					<div class="cell-value">${escapeHtml(data.transporte.nombreResponsable)}</div>
				</td>
				<td style="width: 38%;">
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
				<th style="width: 14%;">Nº INVENTARIO</th>
				<th style="width: 30%;">DESCRIPCION</th>
				<th style="width: 18%;">MARCA</th>
				<th style="width: 18%;">MODELO</th>
				<th style="width: 20%;">SERIAL</th>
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
