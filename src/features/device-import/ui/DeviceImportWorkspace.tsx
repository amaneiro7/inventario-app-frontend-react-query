import { memo, useState } from 'react'
import { BookMarked, FileSpreadsheet } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { DeviceImportWizard } from './DeviceImportWizard'
import { ImportAliasesTab } from './ImportAliasesTab'

type WorkspaceTab = 'wizard' | 'aliases'

export const DeviceImportWorkspace = memo(() => {
	const { hasPermission } = usePermissionCheck()

	const canPreview = hasPermission(PERMISSIONS.IMPORTS.PREVIEW)
	const canApply = hasPermission(PERMISSIONS.IMPORTS.APPLY)
	const canReadAliases = hasPermission(PERMISSIONS.IMPORTS.READ_ALIASES)
	const canManageAliases = hasPermission(PERMISSIONS.IMPORTS.MANAGE_ALIASES)

	const defaultTab: WorkspaceTab = canPreview ? 'wizard' : 'aliases'
	const [selectedTab, setSelectedTab] = useState<WorkspaceTab>(defaultTab)

	const effectiveTab: WorkspaceTab =
		selectedTab === 'aliases' && canReadAliases
			? 'aliases'
			: canPreview
				? 'wizard'
				: 'aliases'
	const showTabs = canPreview && canReadAliases

	return (
		<Tabs
			value={effectiveTab}
			onValueChange={val => setSelectedTab(val as WorkspaceTab)}
			className="w-full space-y-6"
		>
			{showTabs && (
				<TabsList className="w-fit max-w-full justify-start">
					<TabsTrigger value="wizard" className="gap-2">
						<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
						Importación de Equipos
					</TabsTrigger>
					<TabsTrigger value="aliases" className="gap-2">
						<BookMarked className="h-4 w-4" aria-hidden="true" />
						Diccionario de Alias
					</TabsTrigger>
				</TabsList>
			)}

			{canPreview && (
				<TabsContent value="wizard">
					<DeviceImportWizard
						canApply={canApply}
						canManageAliases={canManageAliases}
					/>
				</TabsContent>
			)}

			{canReadAliases && (
				<TabsContent value="aliases">
					<ImportAliasesTab canManageAliases={canManageAliases} />
				</TabsContent>
			)}
		</Tabs>
	)
})

DeviceImportWorkspace.displayName = 'DeviceImportWorkspace'
