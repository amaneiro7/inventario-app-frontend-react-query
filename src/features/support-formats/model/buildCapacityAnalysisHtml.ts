import bncLogo from '@/shared/assets/bnclogo.png'
import { escapeHtml } from '@/features/delivery-act/lib/escapeHtml'

export interface CapacityAnalysisData {
	usuarioNombre: string
	usuarioUnidad: string
	tipoSolicitud: {
		aumentoRam: boolean
		solicitudComputador: boolean
		otrosDispositivos: boolean
		otrosEspecificar: string
	}
	descripcionSolicitud: string
	justificacionSolicitud: string
	equipoActual: {
		modelo: string
		memoriaRam: string
		procesador: string
		discoDuro: string
		sistemaOperativo: string
		softwareInstalado: string
	}
	recomendacion: string
	responsableNombre: string
	responsableCargo: string
}

export function createEmptyCapacityAnalysisData(
	responsableNombre = ''
): CapacityAnalysisData {
	return {
		usuarioNombre: '',
		usuarioUnidad: '',
		tipoSolicitud: {
			aumentoRam: false,
			solicitudComputador: false,
			otrosDispositivos: false,
			otrosEspecificar: ''
		},
		descripcionSolicitud: '',
		justificacionSolicitud: '',
		equipoActual: {
			modelo: '',
			memoriaRam: '',
			procesador: '',
			discoDuro: '',
			sistemaOperativo: '',
			softwareInstalado: ''
		},
		recomendacion: '',
		responsableNombre,
		responsableCargo: 'Especialista de Soporte Técnico'
	}
}

const renderCheckboxSvg = (checked: boolean): string =>
	checked
		? `<span class="chk-box chk-checked" aria-label="Marcado">✓</span>`
		: `<span class="chk-box" aria-label="No marcado">&nbsp;</span>`

export function buildCapacityAnalysisHtml(data: CapacityAnalysisData): string {
	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="UTF-8" />
	<title>${escapeHtml(`Informe de Análisis de Capacidad - ${data.usuarioNombre || 'BNC'}`)}</title>
	<style>
		@page {
			size: letter;
			margin: 14mm 18mm;
		}
		* {
			box-sizing: border-box;
		}
		body {
			font-family: Calibri, 'Segoe UI', Arial, sans-serif;
			color: #111827;
			margin: 0;
			padding: 0;
			font-size: 12px;
			line-height: 1.4;
			-webkit-print-color-adjust: exact;
			print-color-adjust: exact;
		}
		.logo-wrap {
			margin-bottom: 10px;
		}
		.logo-wrap img {
			height: 36px;
			width: auto;
			object-fit: contain;
		}
		.vp-title {
			font-family: Georgia, 'Times New Roman', serif;
			font-size: 14px;
			font-weight: 700;
			color: #111827;
			margin: 0 0 4px;
		}
		.banner-bars {
			margin-bottom: 4px;
		}
		.bar-yellow {
			height: 3px;
			background: #facc15;
		}
		.bar-green {
			height: 3px;
			background: #16a34a;
		}
		.report-title {
			font-size: 12.5px;
			font-weight: 700;
			margin: 0 0 18px;
		}
		.user-table {
			width: 78%;
			margin: 0 auto 18px;
			border-collapse: collapse;
		}
		.user-table th,
		.user-table td {
			border: 1px solid #111827;
			padding: 4px 8px;
			font-size: 12px;
		}
		.user-table th {
			background: #d9d9d9;
			text-align: center;
			font-weight: 400;
		}
		.user-table td.label-col {
			width: 28%;
		}
		.section-heading {
			text-align: center;
			font-weight: 700;
			text-decoration: underline;
			font-size: 12px;
			margin: 14px 0 12px;
		}
		.checklist {
			margin: 0 0 16px;
			padding-left: 6px;
		}
		.check-row {
			display: flex;
			align-items: center;
			gap: 12px;
			margin-bottom: 9px;
			font-size: 12px;
		}
		.chk-box {
			display: inline-flex;
			align-items: center;
			justify-content: center;
			width: 15px;
			height: 15px;
			border: 1.5px solid #4b5563;
			background: #f3f4f6;
			font-size: 11px;
			font-weight: 700;
			line-height: 1;
			flex-shrink: 0;
		}
		.chk-checked {
			background: #dbeafe;
			color: #002c61;
			border-color: #002c61;
		}
		.request-box-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 18px;
		}
		.request-box-table th,
		.request-box-table td {
			border: 1px solid #111827;
			padding: 5px 8px;
			font-size: 11.5px;
		}
		.request-box-table th {
			background: #d9d9d9;
			text-align: center;
			font-weight: 400;
		}
		.request-box-table td {
			min-height: 30px;
			height: 32px;
			vertical-align: top;
			white-space: pre-wrap;
		}
		.note-bold {
			font-weight: 700;
			font-size: 12px;
			margin: 0 0 14px;
		}
		.equip-table {
			width: 100%;
			border-collapse: collapse;
			margin-bottom: 18px;
			font-size: 11.5px;
		}
		.equip-table th,
		.equip-table td {
			border: 1px solid #111827;
			padding: 5px 8px;
			vertical-align: top;
		}
		.equip-table th {
			text-align: center;
			font-weight: 700;
		}
		.equip-labels {
			width: 19%;
			line-height: 1.5;
		}
		.equip-values {
			width: 15%;
			line-height: 1.5;
		}
		.soft-labels {
			width: 21%;
			line-height: 1.5;
		}
		.soft-values {
			width: 45%;
			line-height: 1.5;
			white-space: pre-wrap;
		}
		.rec-block {
			margin-bottom: 24px;
			break-inside: avoid;
		}
		.rec-title {
			font-weight: 700;
			margin: 0 0 8px;
		}
		.rec-text {
			padding-left: 24px;
			white-space: pre-wrap;
			min-height: 20px;
		}
		.sig-center {
			text-align: center;
			font-weight: 700;
			margin: 22px 0 24px;
			line-height: 2;
			break-inside: avoid;
		}
		.sig-name {
			font-weight: 400;
		}
		.red-note {
			font-size: 11.5px;
			line-height: 1.45;
			break-inside: avoid;
		}
		.red-note strong {
			color: #b91c1c;
			display: block;
			margin-bottom: 2px;
		}
		.red-note p {
			margin: 0;
			color: #b91c1c;
			padding-left: 38px;
			text-align: justify;
		}
	</style>
</head>
<body>
	<div class="logo-wrap">
		<img src="${escapeHtml(bncLogo)}" alt="Banco Nacional de Crédito" />
	</div>

	<h1 class="vp-title">Vicepresidencia Arquitectura y Contingencia</h1>
	<div class="banner-bars">
		<div class="bar-yellow"></div>
		<div class="bar-green"></div>
	</div>
	<p class="report-title">INFORME DE: Análisis de Capacidad</p>

	<table class="user-table">
		<thead>
			<tr>
				<th colspan="2">DATOS DEL USUARIO</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="label-col">Nombre:</td>
				<td>${escapeHtml(data.usuarioNombre)}</td>
			</tr>
			<tr>
				<td class="label-col">Unidad:</td>
				<td><strong>${escapeHtml(data.usuarioUnidad)}</strong></td>
			</tr>
		</tbody>
	</table>

	<div class="section-heading">INFORMACION DE LA SOLICITUD</div>

	<div class="checklist">
		<div class="check-row">
			${renderCheckboxSvg(data.tipoSolicitud.aumentoRam)}
			<span>Aumento de Memoria RAM</span>
		</div>
		<div class="check-row">
			${renderCheckboxSvg(data.tipoSolicitud.solicitudComputador)}
			<span>Solicitud de Computador</span>
		</div>
		<div class="check-row">
			${renderCheckboxSvg(data.tipoSolicitud.otrosDispositivos)}
			<span>Otros dispositivos (especifique): ${escapeHtml(data.tipoSolicitud.otrosEspecificar)}</span>
		</div>
	</div>

	<table class="request-box-table">
		<tbody>
			<tr>
				<th>DESCRIPCION DE LA SOLICITUD</th>
			</tr>
			<tr>
				<td>${escapeHtml(data.descripcionSolicitud)}</td>
			</tr>
			<tr>
				<th>JUSTIFICACION DE LA SOLICITUD</th>
			</tr>
			<tr>
				<td>${escapeHtml(data.justificacionSolicitud)}</td>
			</tr>
		</tbody>
	</table>

	<div class="section-heading">INFORMACION DE EQUIPO ACTUAL</div>
	<p class="note-bold">*Solo llenar en caso de Solicitud de Equipo NUEVO o Aumento de Memoria RAM.</p>

	<table class="equip-table">
		<thead>
			<tr>
				<th colspan="2">Descripción del Equipo:</th>
				<th colspan="2">Software Instalado:</th>
			</tr>
		</thead>
		<tbody>
			<tr>
				<td class="equip-labels">
					Modelo:<br />
					Memoria RAM:<br />
					Procesador:<br /><br />
					Disco Duro:
				</td>
				<td class="equip-values">
					${escapeHtml(data.equipoActual.modelo)}<br />
					${escapeHtml(data.equipoActual.memoriaRam)}<br />
					${escapeHtml(data.equipoActual.procesador)}<br />
					${escapeHtml(data.equipoActual.discoDuro)}
				</td>
				<td class="soft-labels">
					Sistema Operativo:<br />
					Software:
				</td>
				<td class="soft-values">${escapeHtml(
					[data.equipoActual.sistemaOperativo, data.equipoActual.softwareInstalado]
						.filter(Boolean)
						.join(', ')
				)}</td>
			</tr>
		</tbody>
	</table>

	<section class="rec-block">
		<p class="rec-title">Recomendación:</p>
		<div class="rec-text">${escapeHtml(data.recomendacion)}</div>
	</section>

	<section class="sig-center">
		<div>Responsable</div>
		${data.responsableNombre ? `<div class="sig-name">${escapeHtml(data.responsableNombre)}</div>` : ''}
		<div>${escapeHtml(data.responsableCargo || 'Especialista de Soporte Técnico')}</div>
	</section>

	<footer class="red-note">
		<strong>Nota:</strong>
		<p>
			Una vez realizado el análisis de capacidad, se deberá especificar las acciones a seguir. En caso que el usuario necesita cambio de equipo y/o piezas o partes, se debe notificar al coordinador o al gerente de soporte justificando dicho cambio con el resultado del análisis realizado al equipo. Y realizar las modificaciones correspondientes en los inventarios del área.
		</p>
	</footer>
</body>
</html>`
}
