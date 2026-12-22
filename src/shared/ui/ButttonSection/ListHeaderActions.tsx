import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventManager } from '@/shared/lib/utils/eventManager'
import Button from '@/shared/ui/Button'
import { AddIcon } from '@/shared/ui/icon/AddIcon'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { DownloadIcon } from '@/shared/ui/icon/DownloadIcon'

interface ListHeaderActionsProps {
	onExportToExcel?: () => Promise<void>
	isDownloading?: boolean
	addUrl?: string
	addLabel?: string
}

/**
 * Acciones principales de cabecera para páginas de listado (exportar y añadir registro).
 */
export const ListHeaderActions = memo(
	({
		onExportToExcel,
		isDownloading = false,
		addUrl,
		addLabel = 'Añadir'
	}: ListHeaderActionsProps) => {
		const navigate = useNavigate()

		return (
			<>
				{onExportToExcel ? (
					<Button
						type="button"
						color="green"
						size="content"
						text={isDownloading ? 'Descargando' : 'Descargar'}
						buttonSize="medium"
						disabled={isDownloading}
						icon={
							isDownloading ? (
								<CircleSpinningIcon width={20} />
							) : (
								<DownloadIcon width={20} className="aspect-square" />
							)
						}
						onClick={eventManager(onExportToExcel)}
					/>
				) : null}
				{addUrl ? (
					<Button
						type="button"
						text={addLabel}
						color="orange"
						size="content"
						onClick={() => navigate(addUrl)}
						buttonSize="medium"
						icon={<AddIcon width={20} fill="white" className="aspect-square" />}
					/>
				) : null}
			</>
		)
	}
)

ListHeaderActions.displayName = 'ListHeaderActions'
