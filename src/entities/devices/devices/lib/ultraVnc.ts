import { saveAs } from 'file-saver'

const DEFAULT_VNC_PORT = 5900
const SAFE_VNC_HOST_REGEX = /^[a-zA-Z0-9._:-]+$/

export interface UltraVncTargetInput {
	ipAddress?: string | null
	computerName?: string | null
	serial?: string | null
	port?: number
}

export interface UltraVncTarget {
	host: string
	port: number
	source: 'ip' | 'hostname'
	filename: string
}

function sanitizeHostValue(rawValue?: string | null): string | null {
	if (!rawValue) return null
	const trimmed = rawValue.trim()
	if (!trimmed || trimmed.length > 253) return null
	if (!SAFE_VNC_HOST_REGEX.test(trimmed)) return null
	return trimmed
}

/**
 * Resuelve el destino de conexión UltraVNC priorizando la dirección IP
 * y usando el nombre de equipo (hostname) como respaldo.
 */
export function resolveUltraVncTarget({
	ipAddress,
	computerName,
	serial,
	port = DEFAULT_VNC_PORT
}: UltraVncTargetInput): UltraVncTarget | null {
	const safeIp = sanitizeHostValue(ipAddress)
	const safeHostname = sanitizeHostValue(computerName)

	const host = safeIp ?? safeHostname
	if (!host) return null

	const source: UltraVncTarget['source'] = safeIp ? 'ip' : 'hostname'
	const rawName = (computerName?.trim() || serial?.trim() || host).replace(/[^a-zA-Z0-9._-]/g, '-')
	const filename = `${rawName || 'conexion'}.vnc`

	return {
		host,
		port: Number.isInteger(port) && port > 0 && port <= 65535 ? port : DEFAULT_VNC_PORT,
		source,
		filename
	}
}

/**
 * Genera el contenido INI estándar compatible con UltraVNC Viewer (`.vnc`).
 */
export function buildUltraVncFileContent(target: Pick<UltraVncTarget, 'host' | 'port'>): string {
	return `[connection]\r\nhost=${target.host}\r\nport=${target.port}\r\n`
}

/**
 * Dispara la descarga de un archivo `.vnc` para iniciar sesión remota con UltraVNC.
 */
export function downloadUltraVncFile(input: UltraVncTargetInput): UltraVncTarget | null {
	const target = resolveUltraVncTarget(input)
	if (!target) return null

	const content = buildUltraVncFileContent(target)
	const blob = new Blob([content], { type: 'application/x-vnc;charset=utf-8' })
	saveAs(blob, target.filename)
	return target
}
