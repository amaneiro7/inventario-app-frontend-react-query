import { memo, useState } from 'react'
import { BookMarked, FileSpreadsheet } from 'lucide-react'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import { cn } from '@/shared/lib/utils'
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
	const [activeTab, setActiveTab] = useState<WorkspaceTab>(defaultTab)

	const showTabs = canPreview && canReadAliases

	return (
		<div className="space-y-6">
			{showTabs && (
				<fieldset className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-xl border p-1">
					<legend className="sr-only">Secciones de importación masiva</legend>
					<button
						type="button"
						aria-pressed={activeTab === 'wizard'}
						onClick={() => setActiveTab('wizard')}
						className={cn(
							'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
							activeTab === 'wizard'
								? 'bg-card text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground'
						)}
					>
						<FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
						Importación de Equipos
					</button>
					<button
						type="button"
						aria-pressed={activeTab === 'aliases'}
						onClick={() => setActiveTab('aliases')}
						className={cn(
							'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors',
							activeTab === 'aliases'
								? 'bg-card text-foreground shadow-xs'
								: 'text-muted-foreground hover:text-foreground'
						)}
					>
						<BookMarked className="h-4 w-4" aria-hidden="true" />
						Diccionario de Alias
					</button>
				</fieldset>
			)}

			{activeTab === 'wizard' && canPreview ? (
				<DeviceImportWizard canApply={canApply} canManageAliases={canManageAliases} />
			) : canReadAliases ? (
				<ImportAliasesTab canManageAliases={canManageAliases} />
			) : null}
		</div>
	)
})

DeviceImportWorkspace.displayName = 'DeviceImportWorkspace'
