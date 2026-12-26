import { memo, useMemo, useRef, useState } from 'react'
import { Plus, Search, Trash2 } from 'lucide-react'
import {
	IMPORT_ALIAS_ENTITY_LABELS,
	IMPORT_ALIAS_ENTITY_TYPES,
	type ImportAliasDto,
	type ImportAliasEntityType
} from '@/entities/deviceImport/domain/deviceImport.types'
import {
	useDeleteImportAlias,
	useImportAliases,
	useSaveImportAliases
} from '@/entities/deviceImport/infra/useDeviceImportQueries'
import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Card, CardContent } from '@/shared/ui/Card'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { ConfirmationModal } from '@/shared/ui/Modal/ConfirmationModal'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { CatalogTargetSelector } from './CatalogTargetSelector'

interface ImportAliasesTabProps {
	canManageAliases: boolean
}

export const ImportAliasesTab = memo(({ canManageAliases }: ImportAliasesTabProps) => {
	const deleteDialogRef = useRef<ModalRef>(null)

	const [entityFilter, setEntityFilter] = useState<ImportAliasEntityType | ''>('')
	const [searchTerm, setSearchTerm] = useState('')
	const [aliasToDelete, setAliasToDelete] = useState<ImportAliasDto | null>(null)

	const [newEntityType, setNewEntityType] = useState<ImportAliasEntityType>('LOCATION')
	const [newSourceValue, setNewSourceValue] = useState('')
	const [newTargetId, setNewTargetId] = useState('')

	const { data: aliases = [], isLoading, isFetching } = useImportAliases(
		entityFilter || undefined
	)
	const saveMutation = useSaveImportAliases()
	const deleteMutation = useDeleteImportAlias()

	const filteredAliases = useMemo(() => {
		const query = searchTerm.trim().toLowerCase()
		if (!query) return aliases
		return aliases.filter(alias =>
			[alias.sourceValue, alias.targetLabel, alias.targetId, alias.entityType]
				.filter(Boolean)
				.some(val => String(val).toLowerCase().includes(query))
		)
	}, [aliases, searchTerm])

	const handleSaveNew = async (event: React.FormEvent) => {
		event.preventDefault()
		if (!newSourceValue.trim() || !newTargetId.trim()) return
		try {
			await saveMutation.mutateAsync([
				{
					entityType: newEntityType,
					sourceValue: newSourceValue.trim(),
					targetId: newTargetId.trim()
				}
			])
			setNewSourceValue('')
			setNewTargetId('')
		} catch {
			// Notificado por el hook
		}
	}

	const handleConfirmDelete = async () => {
		if (!aliasToDelete) return
		const id = aliasToDelete.id
		deleteDialogRef.current?.handleClose()
		setAliasToDelete(null)
		try {
			await deleteMutation.mutateAsync(id)
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<div className="space-y-6">
			{canManageAliases && (
				<Card>
					<CardContent className="p-6">
						<form onSubmit={handleSaveNew} className="space-y-4">
							<div className="space-y-1">
								<h2 className="text-base font-semibold">Agregar nuevo alias</h2>
								<p className="text-muted-foreground text-xs">
									Vincula un texto frecuente de tus hojas Excel con un registro
									real del catálogo para automatizar futuras importaciones.
								</p>
							</div>

							<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[200px_1fr_1fr_auto]">
								<div className="space-y-1">
									<label
										htmlFor="alias-entity-type"
										className="text-muted-foreground block text-xs font-medium"
									>
										Tipo de entidad
									</label>
									<select
										id="alias-entity-type"
										value={newEntityType}
										onChange={event => {
											setNewEntityType(
												event.target.value as ImportAliasEntityType
											)
											setNewTargetId('')
										}}
										className="border-border bg-background text-foreground focus-visible:ring-azul h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
									>
										{IMPORT_ALIAS_ENTITY_TYPES.map(type => (
											<option key={type} value={type}>
												{IMPORT_ALIAS_ENTITY_LABELS[type]}
											</option>
										))}
									</select>
								</div>

								<div className="space-y-1">
									<label
										htmlFor="alias-source-value"
										className="text-muted-foreground block text-xs font-medium"
									>
										Valor en Excel
									</label>
									<input
										id="alias-source-value"
										type="text"
										value={newSourceValue}
										onChange={event => setNewSourceValue(event.target.value)}
										placeholder="Ej. Torre BNC Gerencia Finanzas"
										required
										className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul h-10 w-full rounded-lg border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
									/>
								</div>

								<div className="space-y-1">
									<span className="text-muted-foreground block text-xs font-medium">
										Registro destino
									</span>
									<CatalogTargetSelector
										entityType={newEntityType}
										value={newTargetId}
										name="newAliasTargetId"
										onChange={setNewTargetId}
									/>
								</div>

								<Button
									type="submit"
									color="blue"
									size="content"
									buttonSize="medium"
									text={saveMutation.isPending ? 'Guardando...' : 'Guardar alias'}
									disabled={
										!newSourceValue.trim() ||
										!newTargetId.trim() ||
										saveMutation.isPending
									}
									icon={
										saveMutation.isPending ? (
											<CircleSpinningIcon width={16} />
										) : (
											<Plus className="h-4 w-4" aria-hidden />
										)
									}
								/>
							</div>
						</form>
					</CardContent>
				</Card>
			)}

			<Card>
				<CardContent className="space-y-4 p-6">
					<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex flex-wrap items-center gap-2.5">
							<h2 className="text-base font-semibold">Alias guardados</h2>
							<Badge variant="neutral" size="sm">
								{filteredAliases.length}
							</Badge>
							{isFetching && !isLoading && (
								<span className="text-muted-foreground text-xs">
									Actualizando...
								</span>
							)}
						</div>

						<div className="flex flex-col gap-2 sm:flex-row sm:items-center">
							<select
								aria-label="Filtrar alias por tipo de entidad"
								value={entityFilter}
								onChange={event =>
									setEntityFilter(
										event.target.value as ImportAliasEntityType | ''
									)
								}
								className="border-border bg-background text-foreground focus-visible:ring-azul h-9 rounded-lg border px-2.5 text-xs font-medium focus-visible:ring-2 focus-visible:outline-none"
							>
								<option value="">Todas las entidades</option>
								{IMPORT_ALIAS_ENTITY_TYPES.map(type => (
									<option key={type} value={type}>
										{IMPORT_ALIAS_ENTITY_LABELS[type]}
									</option>
								))}
							</select>

							<div className="relative w-full sm:w-64">
								<Search
									className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 h-4 w-4 -translate-y-1/2"
									aria-hidden="true"
								/>
								<input
									type="search"
									value={searchTerm}
									onChange={event => setSearchTerm(event.target.value)}
									placeholder="Buscar alias o destino..."
									className="border-border bg-background text-foreground placeholder:text-muted-foreground focus-visible:ring-azul h-9 w-full rounded-lg border pr-3 pl-8 text-xs focus-visible:ring-2 focus-visible:outline-none"
								/>
							</div>
						</div>
					</div>

					<div className="border-border overflow-x-auto rounded-lg border">
						<table className="w-full min-w-[640px] text-left text-sm">
							<thead className="bg-muted/60 text-muted-foreground text-xs uppercase">
								<tr>
									<th className="w-44 px-4 py-3 font-semibold">Tipo</th>
									<th className="px-4 py-3 font-semibold">Valor de origen</th>
									<th className="px-4 py-3 font-semibold">Destino en catálogo</th>
									{canManageAliases && (
										<th className="w-24 px-4 py-3 text-right font-semibold">
											Acción
										</th>
									)}
								</tr>
							</thead>
							<tbody className="divide-border divide-y">
								{isLoading ? (
									<tr>
										<td
											colSpan={canManageAliases ? 4 : 3}
											className="text-muted-foreground px-4 py-8 text-center text-sm"
										>
											Cargando diccionario de alias...
										</td>
									</tr>
								) : filteredAliases.length === 0 ? (
									<tr>
										<td
											colSpan={canManageAliases ? 4 : 3}
											className="text-muted-foreground px-4 py-8 text-center text-sm"
										>
											No se encontraron alias registrados para este filtro.
										</td>
									</tr>
								) : (
									filteredAliases.map(alias => (
										<tr key={alias.id} className="hover:bg-muted/30">
											<td className="px-4 py-3">
												<Badge variant="info-soft" size="sm">
													{IMPORT_ALIAS_ENTITY_LABELS[alias.entityType] ??
														alias.entityType}
												</Badge>
											</td>
											<td className="px-4 py-3 font-medium break-words">
												{alias.sourceValue}
											</td>
											<td className="px-4 py-3 text-xs">
												<p className="text-foreground font-semibold">
													{alias.targetLabel ?? alias.targetId}
												</p>
												{alias.targetLabel && (
													<p className="text-muted-foreground font-mono text-[11px]">
														{alias.targetId}
													</p>
												)}
											</td>
											{canManageAliases && (
												<td className="px-4 py-3 text-right">
													<button
														type="button"
														aria-label={`Eliminar alias ${alias.sourceValue}`}
														disabled={deleteMutation.isPending}
														onClick={() => {
															setAliasToDelete(alias)
															deleteDialogRef.current?.handleOpen()
														}}
														className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive inline-flex h-8 w-8 items-center justify-center rounded-md transition-colors disabled:opacity-50"
													>
														<Trash2
															className="h-4 w-4"
															aria-hidden="true"
														/>
													</button>
												</td>
											)}
										</tr>
									))
								)}
							</tbody>
						</table>
					</div>
				</CardContent>
			</Card>

			<Dialog ref={deleteDialogRef} ariaLabel="Confirmar eliminación de alias" size="sm">
				<ConfirmationModal
					title="Eliminar alias"
					onCancel={() => {
						deleteDialogRef.current?.handleClose()
						setAliasToDelete(null)
					}}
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
