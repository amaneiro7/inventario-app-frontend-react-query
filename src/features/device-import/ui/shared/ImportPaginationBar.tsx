import { memo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

interface ImportPaginationBarProps {
	page: number
	totalPages: number
	pageSize: number
	totalItems: number
	onPageChange: (nextPage: number) => void
}

export const ImportPaginationBar = memo(
	({ page, totalPages, pageSize, totalItems, onPageChange }: ImportPaginationBarProps) => {
		if (totalPages <= 1) return null

		return (
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs">
				<span className="text-muted-foreground">
					Mostrando {(page - 1) * pageSize + 1}–
					{Math.min(page * pageSize, totalItems)} de {totalItems} fila(s)
				</span>
				<div className="flex items-center gap-1.5">
					<button
						type="button"
						disabled={page <= 1}
						onClick={() => onPageChange(Math.max(1, page - 1))}
						className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
					>
						<ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
						Anterior
					</button>
					<span className="px-2 font-medium">
						Página {page} / {totalPages}
					</span>
					<button
						type="button"
						disabled={page >= totalPages}
						onClick={() => onPageChange(Math.min(totalPages, page + 1))}
						className="border-border hover:bg-muted inline-flex items-center gap-1 rounded-md border px-2.5 py-1 disabled:opacity-50"
					>
						Siguiente
						<ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
					</button>
				</div>
			</div>
		)
	}
)

ImportPaginationBar.displayName = 'ImportPaginationBar'
