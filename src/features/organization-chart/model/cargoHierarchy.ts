const HIERARCHY_RULES: ReadonlyArray<{ rank: number; pattern: RegExp }> = [
	{ rank: 0, pattern: /\bpresiden(te|ta|cia)\b/ },
	{ rank: 1, pattern: /\b(vicepresiden(te|ta|cia)|vp)\s+ejecutiv[oa]\b/ },
	{ rank: 2, pattern: /\b(vicepresiden(te|ta|cia)|vp)\b/ },
	{ rank: 3, pattern: /\bdirector(a)?\b/ },
	{ rank: 4, pattern: /\bgerente\s+general\b/ },
	{ rank: 5, pattern: /\bgerente\b/ },
	{ rank: 6, pattern: /\bsubgerente\b/ },
	{ rank: 7, pattern: /\bsuperintendente\b/ },
	{ rank: 8, pattern: /\bjef[ea]\b/ },
	{ rank: 9, pattern: /\bcoordinador(a)?\b/ },
	{ rank: 10, pattern: /\b(supervisor(a)?|lider)\b/ },
	{ rank: 11, pattern: /\b(especialista|arquitect[oa]|consultor(a)?)\b/ },
	{
		rank: 12,
		pattern: /\b(analista|ingenier[oa]|administrador(a)?|desarrollador(a)?|oficial)\b/
	},
	{ rank: 13, pattern: /\b(tecnic[oa]|soporte|operador(a)?|cajer[oa]|ejecutiv[oa])\b/ },
	{ rank: 14, pattern: /\b(asistente|auxiliar|secretari[oa]|recepcionista)\b/ },
	{ rank: 15, pattern: /\b(pasante|aprendiz|practicante)\b/ }
]

const UNKNOWN_CARGO_RANK = 99
const MISSING_CARGO_RANK = 100

function normalizeCargoName(name: string): string {
	return name
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.toLowerCase()
		.trim()
}

/**
 * Estima el rango jerárquico de un cargo a partir de su nombre en español.
 * Valores menores indican mayor jerarquía (0 = Presidencia, 99 = Otro, 100 = Sin cargo).
 */
export function resolveCargoHierarchyRank(cargoName?: string | null): number {
	if (!cargoName?.trim()) {
		return MISSING_CARGO_RANK
	}

	const normalized = normalizeCargoName(cargoName)
	for (const rule of HIERARCHY_RULES) {
		if (rule.pattern.test(normalized)) {
			return rule.rank
		}
	}

	return UNKNOWN_CARGO_RANK
}

/**
 * Ordena cargos de mayor a menor jerarquía y desempata alfabéticamente.
 */
export function sortCargosByHierarchy<T extends { name: string }>(cargos: readonly T[]): T[] {
	return [...cargos].sort((a, b) => {
		const rankDiff = resolveCargoHierarchyRank(a.name) - resolveCargoHierarchyRank(b.name)
		if (rankDiff !== 0) {
			return rankDiff
		}
		return a.name.localeCompare(b.name, 'es')
	})
}

function getEmployeeSortName(employee: {
	name?: string | null
	lastName?: string | null
	userName?: string | null
}): string {
	const fullName = `${employee.name ?? ''} ${employee.lastName ?? ''}`.trim()
	return fullName || employee.userName || ''
}

/**
 * Ordena empleados por la jerarquía de su cargo (jefes/coordinadores primero),
 * luego por nombre del cargo y finalmente por nombre del empleado.
 */
export function sortEmployeesByCargoHierarchy<
	T extends {
		name?: string | null
		lastName?: string | null
		userName?: string | null
		cargo?: { name?: string | null } | null
	}
>(employees: readonly T[]): T[] {
	return [...employees].sort((a, b) => {
		const rankDiff =
			resolveCargoHierarchyRank(a.cargo?.name) - resolveCargoHierarchyRank(b.cargo?.name)
		if (rankDiff !== 0) {
			return rankDiff
		}

		const cargoDiff = (a.cargo?.name ?? '').localeCompare(b.cargo?.name ?? '', 'es')
		if (cargoDiff !== 0) {
			return cargoDiff
		}

		return getEmployeeSortName(a).localeCompare(getEmployeeSortName(b), 'es')
	})
}
