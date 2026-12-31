import { memo } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import {
	IMPORT_ALIAS_ENTITY_LABELS,
	IMPORT_ALIAS_ENTITY_TYPES,
	type ImportAliasEntityType
} from '@/entities/deviceImport/domain/deviceImport.types'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Icon } from '@/shared/ui/icon/Icon'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog } from '@/shared/ui/Modal/Modal'
import { Table } from '@/shared/ui/Table/Table'
import { TableBody } from '@/shared/ui/Table/TableBody'
import { TableCell } from '@/shared/ui/Table/TableCell'
import { TableCellEmpty } from '@/shared/ui/Table/TableCellEmpty'
import { TableHead } from '@/shared/ui/Table/TableHead'
import { TableHeader } from '@/shared/ui/Table/TableHeader'
import { TableRow } from '@/shared/ui/Table/TableRow'
import { TableScrollContainer } from '@/shared/ui/Table/TableScrollContainer'
import Typography from '@/shared/ui/Typography'
import { useImportAliasesTab } from '../model/useImportAliasesTab'
import { CatalogTargetSelector } from './CatalogTargetSelector'

interface ImportAliasesTabProps {
	canManageAliases: boolean
}

export const ImportAliasesTab = memo(({ canManageAliases }: ImportAliasesTabProps) => {
	const {
		deleteDialogRef,
		entityFilter,
		setEntityFilter,
		searchTerm,
		setSearchTerm,
		aliasToDelete,
		newEntityType,
		newSourceValue,
		setNewSourceValue,
		newTargetId,
		setNewTargetId,
		filteredAliases,
		isLoading,
		isFetching,
		isSaving,
		isDeleting,
		handleNewEntityTypeChange,
		handleSaveNew,
		openDeleteDialog,
		closeDeleteDialog,
		handleConfirmDelete
	} = useImportAliasesTab()

	return (
		<div className="space-y-6">
			{canManageAliases && (
				<Card>
					<CardContent className="p-6">
						<form onSubmit={handleSaveNew} className="space-y-4">
							<div className="space-y-1">
								<Typography variant="h4" weight="semibold" color="foreground">
									Agregar nuevo alias
								</Typography>
								<Typography
									variant="p"
									option="tiny"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Vincula un texto frecuente de tus hojas Excel con un registro
									real del catálogo para automatizar futuras importaciones.
								</Typography>
							</div>

							<div className="grid grid-cols-1 items-start gap-4 md:grid-cols-[220px_1fr_1fr_auto]">
								<FloatingSelect
									id="alias-entity-type"
									name="entityType"
									label="Tipo de entidad"
									value={newEntityType}
									onChange={event =>
										handleNewEntityTypeChange(
											event.target.value as ImportAliasEntityType
										)
									}
								>
									{IMPORT_ALIAS_ENTITY_TYPES.map(type => (
										<option key={type} value={type}>
											{IMPORT_ALIAS_ENTITY_LABELS[type]}
										</option>
									))}
								</FloatingSelect>

								<Input
									id="alias-source-value"
									name="sourceValue"
									type="text"
									label="Valor en Excel"
									value={newSourceValue}
									placeholder="Ej. Torre BNC Gerencia Finanzas"
									required
									onChange={event => setNewSourceValue(event.target.value)}
								/>

								<CatalogTargetSelector
									entityType={newEntityType}
									value={newTargetId}
									name="newAliasTargetId"
									onChange={setNewTargetId}
								/>

								<div className="pt-0.5">
									<Button
										type="submit"
										color="blue"
										size="content"
										buttonSize="medium"
										text={isSaving ? 'Guardando...' : 'Guardar alias'}
										disabled={
											!newSourceValue.trim() ||
											!newTargetId.trim() ||
											isSaving
										}
										icon={
											isSaving ? (
												<CircleSpinningIcon width={16} />
											) : (
												<Plus className="h-4 w-4" aria-hidden />
											)
										}
									/>
								</div>
							</div>
						</form>
					</CardContent>
				</Card>
			)}

			<Card>
				<CardContent className="space-y-4 p-6">
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex flex-wrap items-center gap-2.5">
							<Typography variant="h4" weight="semibold" color="foreground">
								Alias guardados
							</Typography>
							<Badge variant="neutral" size="sm">
								{filteredAliases.length}
							</Badge>
							{isFetching && !isLoading && (
								<Typography
									variant="span"
									option="tiny"
									color="gray-600"
									className="dark:text-slate-400"
								>
									Actualizando...
								</Typography>
							)}
						</div>

						<div className="flex flex-col gap-3 sm:flex-row sm:items-center">
							<div className="w-full sm:w-52">
								<FloatingSelect
									id="alias-filter-entity-type"
									name="entityFilter"
									label="Tipo de entidad"
									value={entityFilter}
									onChange={event =>
										setEntityFilter(
											event.target.value as ImportAliasEntityType | ''
										)
									}
								>
									<option value="">Todas las entidades</option>
									{IMPORT_ALIAS_ENTITY_TYPES.map(type => (
										<option key={type} value={type}>
											{IMPORT_ALIAS_ENTITY_LABELS[type]}
										</option>
									))}
								</FloatingSelect>
							</div>

							<div className="w-full sm:w-64">
								<Input
									id="alias-search-term"
									name="searchTerm"
									type="search"
									label="Buscar alias o destino"
									value={searchTerm}
									placeholder="Buscar alias o destino..."
									leftIcon={
										<Icon
											name="search"
											className="text-muted-foreground h-4 w-4"
											aria-hidden="true"
										/>
									}
									onChange={event => setSearchTerm(event.target.value)}
								/>
							</div>
						</div>
					</div>

					<TableScrollContainer
						isFetching={isFetching && !isLoading}
						className="border-border/70 bg-card rounded-xl border shadow-xs"
					>
						<Table
							className="w-full min-w-160"
							isFetching={isFetching && !isLoading}
						>
							<TableHeader>
								<TableRow>
									<TableHead size="medium">Tipo</TableHead>
									<TableHead size="xLarge">Valor de origen</TableHead>
									<TableHead size="auto">Destino en catálogo</TableHead>
									{canManageAliases && (
										<TableHead size="xSmall" stickyRight className="text-right">
											Acción
										</TableHead>
									)}
								</TableRow>
							</TableHeader>
							<TableBody>
								{isLoading ? (
									<TableRow>
										<TableCell
											size="auto"
											colSpan={canManageAliases ? 4 : 3}
											className="h-auto py-8 text-center whitespace-normal"
										>
											<Typography
												variant="span"
												option="small"
												color="gray-600"
												className="dark:text-slate-400"
											>
												Cargando diccionario de alias...
											</Typography>
										</TableCell>
									</TableRow>
								) : filteredAliases.length === 0 ? (
									<TableCellEmpty />
								) : (
									filteredAliases.map(alias => (
										<TableRow key={alias.id}>
											<TableCell
												size="medium"
												className="h-auto py-3 align-top whitespace-normal"
											>
												<Badge variant="info-soft" size="sm">
													{IMPORT_ALIAS_ENTITY_LABELS[alias.entityType] ??
														alias.entityType}
												</Badge>
											</TableCell>
											<TableCell
												size="xLarge"
												className="h-auto py-3 align-top font-medium wrap-break-words whitespace-normal"
											>
												{alias.sourceValue}
											</TableCell>
											<TableCell
												size="auto"
												className="h-auto py-3 align-top whitespace-normal"
											>
												<Typography
													variant="p"
													option="tiny"
													weight="semibold"
													color="foreground"
												>
													{alias.targetLabel ?? alias.targetId}
												</Typography>
												{alias.targetLabel && (
													<Typography
														variant="p"
														option="tiny"
														color="gray-600"
														className="font-mono text-[11px] dark:text-slate-400"
													>
														{alias.targetId}
													</Typography>
												)}
											</TableCell>
											{canManageAliases && (
												<TableCell
													size="xSmall"
													align="right"
													stickyRight
													className="pe-2"
												>
													<button
														type="button"
														aria-label={`Eliminar alias ${alias.sourceValue}`}
														disabled={isDeleting}
														onClick={() => openDeleteDialog(alias)}
														className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-50"
													>
														<Trash2
															className="h-4 w-4"
															aria-hidden="true"
														/>
													</button>
												</TableCell>
											)}
										</TableRow>
									))
								)}
							</TableBody>
						</Table>
					</TableScrollContainer>
				</CardContent>
			</Card>

			<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación de alias" size="sm">
				<ConfirmationModal
					title="Eliminar alias"
					onCancel={closeDeleteDialog}
					onConfirm={handleConfirmDelete}
					description={
						<>
							¿Estás seguro de eliminar el alias{' '}
							<strong>{aliasToDelete?.sourceValue}</strong>?
						</>
					}
				/>
			</Dialog>
		</div>
	)
})

ImportAliasesTab.displayName = 'ImportAliasesTab'
