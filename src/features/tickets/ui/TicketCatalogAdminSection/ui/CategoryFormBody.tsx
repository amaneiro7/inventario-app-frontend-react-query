import { lazy, memo, Suspense, useState } from 'react'
import { X } from 'lucide-react'
import type {
	TicketAreaDto,
	TicketCategoryDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { useSaveTicketCategory } from '@/entities/ticket/infra/useTicketCatalogQueries'
import { usePermissionCheck } from '@/features/auth/hook/usePermissionCheck'
import { PERMISSIONS } from '@/shared/config/permissions'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)

interface CategoryFormBodyProps {
	category: TicketCategoryDto | null
	defaultAreaId: string
	areas: TicketAreaDto[]
	onClose: () => void
}

/**
 * Formulario modal para crear o editar una categoría de soporte.
 */
export const CategoryFormBody = memo(
	({ category, defaultAreaId, areas, onClose }: CategoryFormBodyProps) => {
		const { hasPermission } = usePermissionCheck()
		const canReadUnidades = hasPermission(PERMISSIONS.UNIDADES.READ_LIST)
		const saveMutation = useSaveTicketCategory()
		const [areaId, setAreaId] = useState(category?.areaId ?? defaultAreaId)
		const [name, setName] = useState(category?.name ?? '')
		const [description, setDescription] = useState(category?.description ?? '')
		const [defaultUnidadId, setDefaultUnidadId] = useState(category?.defaultUnidadId ?? '')
		const [isActive, setIsActive] = useState(category?.isActive !== false)
		const [sortOrder, setSortOrder] = useState(category?.sortOrder?.toString() ?? '0')

		const handleSubmit = async (event: React.FormEvent) => {
			event.preventDefault()
			try {
				await saveMutation.mutateAsync({
					id: category?.id,
					payload: {
						areaId,
						name: name.trim(),
						description: description.trim() || null,
						defaultUnidadId: defaultUnidadId || null,
						isActive,
						sortOrder: sortOrder ? Number(sortOrder) : 0,
						...(category?.version !== undefined ? { version: category.version } : {})
					}
				})
				onClose()
			} catch {
				// Notificado por el hook
			}
		}

		return (
			<div className="bg-card text-foreground flex flex-col">
				<div className="border-border flex items-center justify-between border-b px-6 py-4">
					<h2 className="text-base font-semibold">
						{category ? `Editar categoría: ${category.name}` : 'Nueva categoría'}
					</h2>
					<button type="button" onClick={onClose} aria-label="Cerrar" className="p-1">
						<X className="h-4 w-4" aria-hidden="true" />
					</button>
				</div>
				<form onSubmit={handleSubmit} className="space-y-3 p-6 text-xs">
					<div className="space-y-1">
						<label htmlFor="cat-area" className="block font-semibold">
							Área *
						</label>
						<select
							id="cat-area"
							required
							value={areaId}
							onChange={e => setAreaId(e.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
						>
							{areas.map(a => (
								<option key={a.id} value={a.id}>
									{a.name}
								</option>
							))}
						</select>
					</div>
					<div className="space-y-1">
						<label htmlFor="cat-name" className="block font-semibold">
							Nombre *
						</label>
						<input
							id="cat-name"
							required
							type="text"
							value={name}
							onChange={e => setName(e.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
						/>
					</div>
					<div className="space-y-1">
						<label htmlFor="cat-desc" className="block font-semibold">
							Descripción
						</label>
						<textarea
							id="cat-desc"
							rows={2}
							value={description}
							onChange={e => setDescription(e.target.value)}
							className="border-border bg-background w-full rounded-lg border px-2.5 py-1.5"
						/>
					</div>
					{canReadUnidades && (
						<Suspense fallback={<InputFallback />}>
							<UnidadCombobox
								method="search"
								name="defaultUnidadId"
								label="Unidad resolutora por defecto (opcional)"
								value={defaultUnidadId}
								handleChange={(_n, val) => setDefaultUnidadId(String(val ?? ''))}
							/>
						</Suspense>
					)}
					<div className="flex flex-wrap items-center justify-between gap-3">
						<label className="flex cursor-pointer items-center gap-2 font-medium">
							<input
								type="checkbox"
								checked={isActive}
								onChange={e => setIsActive(e.target.checked)}
								className="accent-azul h-4 w-4 rounded"
							/>
							Categoría activa
						</label>
						<input
							type="number"
							aria-label="Orden de la categoría"
							value={sortOrder}
							onChange={e => setSortOrder(e.target.value)}
							className="border-border bg-background h-8 w-24 rounded-lg border px-2 text-xs"
						/>
					</div>
					<div className="border-border flex justify-end gap-2 border-t pt-3">
						<Button
							type="button"
							color="gray"
							size="content"
							buttonSize="small"
							text="Cancelar"
							onClick={onClose}
						/>
						<Button
							type="submit"
							color="blue"
							size="content"
							buttonSize="small"
							text={saveMutation.isPending ? 'Guardando...' : 'Guardar'}
							disabled={saveMutation.isPending}
							icon={
								saveMutation.isPending ? (
									<CircleSpinningIcon width={14} />
								) : undefined
							}
						/>
					</div>
				</form>
			</div>
		)
	}
)

CategoryFormBody.displayName = 'CategoryFormBody'
