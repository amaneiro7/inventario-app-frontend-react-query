import { memo, useState } from 'react'
import { X } from 'lucide-react'
import type { TicketAreaDto } from '@/entities/ticket/domain/ticketCatalog.types'
import { useSaveTicketArea } from '@/entities/ticket/infra/useTicketCatalogQueries'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'

interface AreaFormBodyProps {
	area: TicketAreaDto | null
	onClose: () => void
}

/**
 * Formulario modal para crear o editar un área de soporte.
 */
export const AreaFormBody = memo(({ area, onClose }: AreaFormBodyProps) => {
	const saveMutation = useSaveTicketArea()
	const [code, setCode] = useState(area?.code ?? '')
	const [name, setName] = useState(area?.name ?? '')
	const [description, setDescription] = useState(area?.description ?? '')
	const [isActive, setIsActive] = useState(area?.isActive !== false)
	const [sortOrder, setSortOrder] = useState(area?.sortOrder?.toString() ?? '0')

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		try {
			await saveMutation.mutateAsync({
				id: area?.id,
				payload: {
					code: code.trim(),
					name: name.trim(),
					description: description.trim() || null,
					isActive,
					sortOrder: sortOrder ? Number(sortOrder) : 0,
					...(area?.version !== undefined ? { version: area.version } : {})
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
					{area ? `Editar área: ${area.name}` : 'Nueva área de soporte'}
				</h2>
				<button type="button" onClick={onClose} aria-label="Cerrar" className="p-1">
					<X className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>
			<form onSubmit={handleSubmit} className="space-y-3 p-6 text-xs">
				<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
					<div className="space-y-1">
						<label htmlFor="area-code" className="block font-semibold">
							Código *
						</label>
						<input
							id="area-code"
							required
							type="text"
							value={code}
							onChange={e => setCode(e.target.value)}
							placeholder="Ej. TI"
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5 font-mono"
						/>
					</div>
					<div className="space-y-1">
						<label htmlFor="area-name" className="block font-semibold">
							Nombre *
						</label>
						<input
							id="area-name"
							required
							type="text"
							value={name}
							onChange={e => setName(e.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5"
						/>
					</div>
				</div>
				<div className="space-y-1">
					<label htmlFor="area-desc" className="block font-semibold">
						Descripción
					</label>
					<textarea
						id="area-desc"
						rows={2}
						value={description}
						onChange={e => setDescription(e.target.value)}
						className="border-border bg-background w-full rounded-lg border px-2.5 py-1.5"
					/>
				</div>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<label className="flex cursor-pointer items-center gap-2 font-medium">
						<input
							type="checkbox"
							checked={isActive}
							onChange={e => setIsActive(e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Área activa
					</label>
					<input
						type="number"
						aria-label="Orden del área"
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
							saveMutation.isPending ? <CircleSpinningIcon width={14} /> : undefined
						}
					/>
				</div>
			</form>
		</div>
	)
})

AreaFormBody.displayName = 'AreaFormBody'
