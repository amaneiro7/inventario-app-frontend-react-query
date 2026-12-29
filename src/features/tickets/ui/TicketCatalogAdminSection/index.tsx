import { memo } from 'react'
import { FolderTree, Route as RouteIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import { Loading } from '@/shared/ui/Loading'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { TicketRoutingRulesPanel } from '../TicketRoutingRulesPanel'
import { TicketTemplateFormModal } from '../TicketTemplateFormModal'
import { useTicketCatalogAdmin } from './model/useTicketCatalogAdmin'
import { AreaFormBody } from './ui/AreaFormBody'
import { CatalogAreasSidebar } from './ui/CatalogAreasSidebar'
import { CatalogCategoryTree } from './ui/CatalogCategoryTree'
import { CategoryFormBody } from './ui/CategoryFormBody'

export const TicketCatalogAdminSection = memo(() => {
	const {
		canManage,
		isLoading,
		areas,
		routingRules,
		activeArea,
		subTab,
		setSubTab,
		setSelectedAreaId,
		areaModalOpen,
		setAreaModalOpen,
		editingArea,
		openCreateArea,
		openEditArea,
		categoryModalOpen,
		setCategoryModalOpen,
		editingCategory,
		openCreateCategory,
		openEditCategory,
		templateModalOpen,
		setTemplateModalOpen,
		editingTemplate,
		defaultTemplateCategoryId,
		openCreateTemplate,
		openEditTemplate,
		deleteDialogRef,
		deleteTarget,
		requestDelete,
		cancelDelete,
		handleConfirmDelete
	} = useTicketCatalogAdmin()

	if (isLoading) {
		return (
			<div className="py-12">
				<Loading />
			</div>
		)
	}

	return (
		<div className="space-y-5">
			<fieldset className="border-border bg-muted/40 inline-flex flex-wrap gap-1 rounded-xl border p-1">
				<legend className="sr-only">Secciones de catálogo de tickets</legend>
				<button
					type="button"
					aria-pressed={subTab === 'tree'}
					onClick={() => setSubTab('tree')}
					className={cn(
						'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
						subTab === 'tree'
							? 'bg-card text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'
					)}
				>
					<FolderTree className="h-4 w-4" aria-hidden="true" />
					Áreas, Categorías y Plantillas
				</button>
				<button
					type="button"
					aria-pressed={subTab === 'routing'}
					onClick={() => setSubTab('routing')}
					className={cn(
						'inline-flex items-center gap-2 rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm',
						subTab === 'routing'
							? 'bg-card text-foreground shadow-xs'
							: 'text-muted-foreground hover:text-foreground'
					)}
				>
					<RouteIcon className="h-4 w-4" aria-hidden="true" />
					Reglas de Enrutamiento y Simulador
				</button>
			</fieldset>

			{subTab === 'routing' ? (
				<TicketRoutingRulesPanel
					areas={areas}
					routingRules={routingRules}
					canManage={canManage}
				/>
			) : (
				<div className="grid grid-cols-1 gap-5 lg:grid-cols-[300px_1fr]">
					<CatalogAreasSidebar
						areas={areas}
						activeAreaId={activeArea?.id}
						canManage={canManage}
						onSelectArea={setSelectedAreaId}
						onCreateArea={openCreateArea}
						onEditArea={openEditArea}
						onRequestDelete={requestDelete}
					/>

					<CatalogCategoryTree
						activeArea={activeArea}
						canManage={canManage}
						onCreateCategory={openCreateCategory}
						onEditCategory={openEditCategory}
						onCreateTemplate={openCreateTemplate}
						onEditTemplate={openEditTemplate}
						onRequestDelete={requestDelete}
					/>
				</div>
			)}

			<Dialog
				open={areaModalOpen}
				onOpenChange={open => {
					if (!open) setAreaModalOpen(false)
				}}
				ariaLabel={editingArea ? 'Editar área' : 'Nueva área'}
				size="md"
			>
				{areaModalOpen && (
					<AreaFormBody
						key={editingArea?.id ?? 'new-area'}
						area={editingArea}
						onClose={() => setAreaModalOpen(false)}
					/>
				)}
			</Dialog>

			<Dialog
				open={categoryModalOpen}
				onOpenChange={open => {
					if (!open) setCategoryModalOpen(false)
				}}
				ariaLabel={editingCategory ? 'Editar categoría' : 'Nueva categoría'}
				size="md"
			>
				{categoryModalOpen && (
					<CategoryFormBody
						key={editingCategory?.id ?? 'new-cat'}
						category={editingCategory}
						defaultAreaId={activeArea?.id ?? ''}
						areas={areas}
						onClose={() => setCategoryModalOpen(false)}
					/>
				)}
			</Dialog>

			<TicketTemplateFormModal
				open={templateModalOpen}
				template={editingTemplate}
				defaultCategoryId={defaultTemplateCategoryId}
				areas={areas}
				onClose={() => setTemplateModalOpen(false)}
			/>

			<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación" size="sm">
				<ConfirmationModal
					title="Confirmar eliminación"
					onCancel={cancelDelete}
					onConfirm={handleConfirmDelete}
					description={
						<>
							¿Estás seguro de eliminar <strong>{deleteTarget?.label}</strong>?
						</>
					}
				/>
			</Dialog>
		</div>
	)
})

TicketCatalogAdminSection.displayName = 'TicketCatalogAdminSection'
