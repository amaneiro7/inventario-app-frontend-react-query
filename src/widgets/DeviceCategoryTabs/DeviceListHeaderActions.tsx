import { memo } from 'react'
import { ListHeaderActions } from '@/shared/ui/ButttonSection/ListHeaderActions'

interface DeviceListHeaderActionsProps {
	onExportToExcel: () => Promise<void>
	isDownloading?: boolean
}

export const DeviceListHeaderActions = memo(
	({ onExportToExcel, isDownloading = false }: DeviceListHeaderActionsProps) => {
		return (
			<ListHeaderActions
				onExportToExcel={onExportToExcel}
				isDownloading={isDownloading}
				addUrl="/form/device/add"
			/>
		)
	}
)

DeviceListHeaderActions.displayName = 'DeviceListHeaderActions'
