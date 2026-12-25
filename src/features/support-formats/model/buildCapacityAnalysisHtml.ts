import bncLogo from '@/shared/assets/bnclogo.png'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { escapeHtml, resolveAssetUrl } from '@/features/delivery-act/lib/escapeHtml'
import { extractEquipmentSpecsFromDevice } from '@/features/delivery-act/model/buildInstallationControlHtml'
import printFormatsCssUrl from '@/features/delivery-act/lib/printFormats.css?url'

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

export function mapDeviceToCurrentHardware(
	device: DeviceDto
): Omit<CapacityAnalysisData['equipoActual'], 'softwareInstalado'> {
	const specs = extractEquipmentSpecsFromDevice(device)
	return {
		modelo: device.model?.name ?? '',
		memoriaRam: specs.memoriaRam,
		procesador: specs.velocidadPc,
		discoDuro: specs.capacidadDd,
		sistemaOperativo: specs.sistemaOperativo
	}
}

export function mapEmployeeToCapacityAnalysisPatch(employee: EmployeeDto): {
	usuarioNombre: string
	usuarioUnidad: string
	equipoActual?: Omit<CapacityAnalysisData['equipoActual'], 'softwareInstalado'>
} {
	const usuarioNombre =
		[employee.name, employee.lastName].filter(Boolean).join(' ') || employee.userName || ''
	const usuarioUnidad = employee.unidad?.name ?? ''
	const primaryDevice =
		(employee.devices ?? []).find(device => Boolean(device.computer)) ??
		(employee.devices ?? [])[0]

	return {
		usuarioNombre,
		usuarioUnidad,
		...(primaryDevice ? { equipoActual: mapDeviceToCurrentHardware(primaryDevice) } : {})
	}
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
	<link rel="stylesheet" href="${escapeHtml(resolveAssetUrl(printFormatsCssUrl))}" />
</head>
<body class="print-capacity">
	<div class="logo-wrap">
		<img src="${escapeHtml(resolveAssetUrl(bncLogo))}" alt="Banco Nacional de Crédito" />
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
