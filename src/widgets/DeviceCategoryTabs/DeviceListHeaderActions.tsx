import { memo } from 'react'
import { useNavigate } from 'react-router-dom'
import { eventManager } from '@/shared/lib/utils/eventManager'
import Button from '@/shared/ui/Button'
import { AddIcon } from '@/shared/ui/icon/AddIcon'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { DownloadIcon } from '@/shared/ui/icon/DownloadIcon'

interface DeviceListHeaderActionsProps {
	onExportToExcel: () => Promise<void>
	isDownloading?: boolean
}

export const DeviceListHeaderActions = memo(
	({ onExportToExcel, isDownloading = false }: DeviceListHeaderActionsProps) => {
		const navigate = useNavigate()

		return (
			<>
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
				<Button
					type="button"
					text="Añadir"
					color="orange"
					size="content"
					onClick={() => navigate('/form/device/add')}
					buttonSize="medium"
					icon={<AddIcon width={20} fill="white" className="aspect-square" />}
				/>
			</>
		)
	}
)

DeviceListHeaderActions.displayName = 'DeviceListHeaderActions'
