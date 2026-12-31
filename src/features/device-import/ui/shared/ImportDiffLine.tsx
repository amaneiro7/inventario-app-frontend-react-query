import { memo } from 'react'
import {
	formatImportDiffField,
	formatImportDiffValue,
	type ImportItemDiffDto
} from '@/entities/deviceImport/domain/deviceImport.types'

export const ImportDiffLine = memo(({ diff }: { diff: ImportItemDiffDto }) => {
	const oldText = formatImportDiffValue(diff.field, diff.oldValue, diff.oldLabel)
	const newText = formatImportDiffValue(diff.field, diff.newValue, diff.newLabel)
	return (
		<div className="bg-muted/40 flex flex-wrap items-baseline gap-1.5 rounded px-2 py-1 text-xs">
			<span className="text-foreground font-semibold">
				{formatImportDiffField(diff.field)}:
			</span>
			<span className="text-muted-foreground line-through">{oldText}</span>
			<span className="text-muted-foreground">→</span>
			<span className="font-semibold text-emerald-700 dark:text-emerald-300">{newText}</span>
		</div>
	)
})

ImportDiffLine.displayName = 'ImportDiffLine'
