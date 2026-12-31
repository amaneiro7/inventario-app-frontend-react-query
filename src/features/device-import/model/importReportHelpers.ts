import {
	formatImportDiffField,
	formatImportDiffValue,
	IMPORT_ALIAS_ENTITY_LABELS,
	type DeviceImportApplyDto,
	type ImportApplyAppliedRowDto,
	type ImportApplyPendingReviewRowDto
} from '@/entities/deviceImport/domain/deviceImport.types'

export type ReportTab = 'applied' | 'pendingReview' | 'unresolvedDependencies' | 'failed'

export function resolveDefaultReportTab(result: DeviceImportApplyDto): ReportTab {
	if (result.failed.length > 0) return 'failed'
	if ((result.applied?.length ?? 0) > 0) return 'applied'
	if ((result.pendingReview?.length ?? 0) > 0) return 'pendingReview'
	if ((result.unresolvedDependencies?.length ?? 0) > 0) return 'unresolvedDependencies'
	return 'applied'
}

export function filterAppliedRows(
	rows: ImportApplyAppliedRowDto[],
	query: string
): ImportApplyAppliedRowDto[] {
	const normalized = query.trim().toLowerCase()
	if (!normalized) return rows
	return rows.filter(row =>
		[row.rowNumber, row.action, row.serial, row.computerName, row.ipAddress, row.ubicacion]
			.filter(Boolean)
			.some(value => String(value).toLowerCase().includes(normalized))
	)
}

export function filterPendingRows(
	rows: ImportApplyPendingReviewRowDto[],
	query: string
): ImportApplyPendingReviewRowDto[] {
	const normalized = query.trim().toLowerCase()
	if (!normalized) return rows
	return rows.filter(row =>
		[
			row.rowNumber,
			row.serial,
			row.computerName,
			row.ipAddress,
			row.ubicacion,
			...row.reasons
		]
			.filter(Boolean)
			.some(value => String(value).toLowerCase().includes(normalized))
	)
}

export function buildReportTsv(tab: ReportTab, applyResult: DeviceImportApplyDto): string | null {
	const appliedRows = applyResult.applied ?? []
	const pendingRows = applyResult.pendingReview ?? []
	const unresolvedDeps = applyResult.unresolvedDependencies ?? []
	const failedRows = applyResult.failed ?? []

	let header = ''
	let lines: string[] = []

	if (tab === 'applied') {
		header = ['Fila', 'Acción', 'Equipo', 'Serial', 'IP', 'Ubicación', 'Cambios'].join('\t')
		lines = appliedRows.map(row =>
			[
				row.rowNumber,
				row.action,
				row.computerName ?? '',
				row.serial ?? '',
				row.ipAddress ?? '',
				row.ubicacion ?? '',
				(row.diffs ?? [])
					.map(
						d =>
							`${formatImportDiffField(d.field)}: ${formatImportDiffValue(d.field, d.oldValue, d.oldLabel)} -> ${formatImportDiffValue(d.field, d.newValue, d.newLabel)}`
					)
					.join(' | ')
			].join('\t')
		)
	} else if (tab === 'pendingReview') {
		header = ['Fila', 'Equipo', 'Serial', 'IP', 'Ubicación', 'Motivos', 'Alertas'].join('\t')
		lines = pendingRows.map(row =>
			[
				row.rowNumber,
				row.computerName ?? '',
				row.serial ?? '',
				row.ipAddress ?? '',
				row.ubicacion ?? '',
				row.reasons.join(' | '),
				(row.warnings ?? []).join(' | ')
			].join('\t')
		)
	} else if (tab === 'unresolvedDependencies') {
		header = ['Entidad', 'Valor en Excel', 'Filas afectadas', 'Muestra', 'Motivo'].join('\t')
		lines = unresolvedDeps.map(dep =>
			[
				IMPORT_ALIAS_ENTITY_LABELS[dep.entityType] ?? dep.entityType,
				dep.sourceValue,
				dep.affectedRowsCount,
				dep.sampleRowNumbers.join(', '),
				dep.reason
			].join('\t')
		)
	} else {
		header = ['Fila', 'Acción', 'Serial', 'Equipo', 'Error'].join('\t')
		lines = failedRows.map(row =>
			[row.rowNumber, row.action, row.serial ?? '', row.computerName ?? '', row.error].join(
				'\t'
			)
		)
	}

	if (lines.length === 0) return null
	return [header, ...lines].join('\n')
}
