import { memo, type MouseEventHandler } from 'react'
import Button from '@/shared/ui/Button'
import { AddIcon } from '@/shared/ui/icon/AddIcon'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { DownloadIcon } from '@/shared/ui/icon/DownloadIcon'
import { FilterIcon } from '@/shared/ui/icon/FilterIcon'
import { eventManager } from '@/shared/lib/utils/eventManager'

interface ButtonSectionProps {
	handleClear?: () => void
	handleAdd?: () => void
	handleExportToExcel?: () => Promise<void>
	loading?: boolean
	filterButton?: boolean
	hasDownloadPermission?: boolean
	handleFilter?: MouseEventHandler<HTMLButtonElement>
}

export const ButtonSection = memo(
	({
		loading = false,
		filterButton = false,
		handleFilter,
		handleAdd,
		handleClear,
		handleExportToExcel,
		hasDownloadPermission = true,
		children
	}: React.PropsWithChildren<ButtonSectionProps>) => {
		return (
			<section className="border-border/60 mt-3 flex w-full flex-wrap items-center justify-between gap-2 border-t pt-3">
				<div className="flex flex-wrap items-center gap-2">
					{handleExportToExcel && hasDownloadPermission && (
						<Button
							type="button"
							color="green"
							size="content"
							text={loading ? 'Descargando' : `Descargar`}
							buttonSize="medium"
							disabled={loading}
							icon={
								loading ? (
									<CircleSpinningIcon width={20} />
								) : (
									<DownloadIcon width={20} className="aspect-square" />
								)
							}
							onClick={eventManager(handleExportToExcel)}
						/>
					)}

					{handleAdd && (
						<Button
							type="button"
							text="Añadir"
							color="orange"
							size="content"
							onClick={handleAdd}
							buttonSize="medium"
							icon={<AddIcon width={20} fill="white" className="aspect-square" />}
						/>
					)}

					{handleClear && (
						<Button
							color="blanco"
							size="content"
							type="reset"
							buttonSize="medium"
							text="Limpiar"
							onClick={handleClear}
						/>
					)}

					{filterButton && (
						<Button
							type="button"
							color="blanco"
							size="content"
							text="Filtros"
							data-filter-aside-button="true"
							buttonSize="medium"
							onClick={handleFilter}
							icon={<FilterIcon width={14} className="aspect-square" />}
						/>
					)}
				</div>
				{children ? <div className="ml-auto w-56">{children}</div> : null}
			</section>
		)
	}
)
