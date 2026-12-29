import { lazy, memo, Suspense, useState } from 'react'
import { X } from 'lucide-react'
import type {
	TicketAreaDto,
	TicketRoutingRuleDto
} from '@/entities/ticket/domain/ticketCatalog.types'
import { useSaveTicketRoutingRule } from '@/entities/ticket/infra/useTicketCatalogQueries'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'

const UnidadCombobox = lazy(() =>
	import('@/entities/employee/unidad/infra/ui/UnidadComboBox').then(m => ({
		default: m.UnidadCombobox
	}))
)
const LocationCombobox = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationComboBox').then(m => ({
		default: m.LocationCombobox
	}))
)
const RegionCombobox = lazy(() =>
	import('@/entities/locations/region/infra/ui/RegionComboBox').then(m => ({
		default: m.RegionCombobox
	}))
)
const StateCombobox = lazy(() =>
	import('@/entities/locations/state/infra/ui/StateComboBox').then(m => ({
		default: m.StateCombobox
	}))
)
const CityCombobox = lazy(() =>
	import('@/entities/locations/city/infra/ui/CityComboBox').then(m => ({
		default: m.CityCombobox
	}))
)

interface RoutingRuleFormBodyProps {
	rule: TicketRoutingRuleDto | null
	areas: TicketAreaDto[]
	onClose: () => void
}

/**
 * Formulario modal para crear o editar una regla de enrutamiento regional.
 */
export const RoutingRuleFormBody = memo(({ rule, areas, onClose }: RoutingRuleFormBodyProps) => {
	const saveMutation = useSaveTicketRoutingRule()

	const [areaId, setAreaId] = useState(rule?.areaId ?? '')
	const [categoryId, setCategoryId] = useState(rule?.categoryId ?? '')
	const [templateId, setTemplateId] = useState(rule?.templateId ?? '')
	const [regionId, setRegionId] = useState(rule?.regionId ?? '')
	const [stateId, setStateId] = useState(rule?.stateId ?? '')
	const [cityId, setCityId] = useState(rule?.cityId ?? '')
	const [locationId, setLocationId] = useState(rule?.locationId ?? '')
	const [targetUnidadId, setTargetUnidadId] = useState(rule?.targetUnidadId ?? '')
	const [priorityOrder, setPriorityOrder] = useState(rule?.priorityOrder?.toString() ?? '0')
	const [isActive, setIsActive] = useState(rule?.isActive !== false)
	const [error, setError] = useState<string | null>(null)

	const availableCategories = areaId
		? (areas.find(a => a.id === areaId)?.categories ?? [])
		: areas.flatMap(a => a.categories ?? [])

	const availableTemplates = categoryId
		? (availableCategories.find(c => c.id === categoryId)?.templates ?? [])
		: availableCategories.flatMap(c => c.templates ?? [])

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault()
		setError(null)
		if (!areaId && !categoryId && !templateId) {
			setError('Debes seleccionar al menos un área, categoría o plantilla.')
			return
		}
		if (!targetUnidadId) {
			setError('Debes seleccionar una unidad destino.')
			return
		}
		try {
			await saveMutation.mutateAsync({
				id: rule?.id,
				payload: {
					areaId: areaId || null,
					categoryId: categoryId || null,
					templateId: templateId || null,
					regionId: regionId || null,
					stateId: stateId || null,
					cityId: cityId || null,
					locationId: locationId || null,
					targetUnidadId,
					priorityOrder: priorityOrder ? Number(priorityOrder) : 0,
					isActive,
					...(rule?.version !== undefined ? { version: rule.version } : {})
				}
			})
			onClose()
		} catch {
			// Notificado por el hook
		}
	}

	return (
		<div className="bg-card text-foreground flex max-h-[85vh] flex-col">
			<div className="border-border flex items-center justify-between gap-3 border-b px-6 py-4">
				<h2 className="text-lg font-semibold">
					{rule ? 'Editar regla de enrutamiento' : 'Nueva regla de enrutamiento'}
				</h2>
				<button
					type="button"
					onClick={onClose}
					aria-label="Cerrar formulario de regla"
					className="text-muted-foreground hover:bg-muted rounded-md p-1.5"
				>
					<X className="h-4 w-4" aria-hidden="true" />
				</button>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto p-6 text-xs">
				<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
					<div className="border-border bg-muted/20 space-y-3 rounded-lg border p-3 sm:col-span-2">
						<p className="text-muted-foreground text-[11px] font-medium">
							Indica al menos un alcance: área, categoría o plantilla específica.
						</p>
						<div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
							<FloatingSelect
								id="rule-area"
								name="areaId"
								label="Área (opcional)"
								value={areaId}
								onChange={event => {
									setAreaId(event.target.value)
									setCategoryId('')
									setTemplateId('')
								}}
							>
								<option value="">Todas / Ninguna</option>
								{areas.map(area => (
									<option key={area.id} value={area.id}>
										{area.name}
									</option>
								))}
							</FloatingSelect>

							<FloatingSelect
								id="rule-category"
								name="categoryId"
								label="Categoría (opcional)"
								value={categoryId}
								onChange={event => {
									setCategoryId(event.target.value)
									setTemplateId('')
								}}
							>
								<option value="">Todas / Ninguna</option>
								{availableCategories.map(cat => (
									<option key={cat.id} value={cat.id}>
										{cat.name}
									</option>
								))}
							</FloatingSelect>

							<FloatingSelect
								id="rule-template"
								name="templateId"
								label="Plantilla (opcional)"
								value={templateId}
								onChange={event => setTemplateId(event.target.value)}
							>
								<option value="">Todas / Ninguna</option>
								{availableTemplates.map(tpl => (
									<option key={tpl.id} value={tpl.id}>
										{tpl.name}
									</option>
								))}
							</FloatingSelect>
						</div>
					</div>

					<Suspense fallback={<InputFallback />}>
						<RegionCombobox
							name="ruleRegionId"
							value={regionId}
							handleChange={(_n, val) => setRegionId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<StateCombobox
							name="ruleStateId"
							value={stateId}
							regionId={regionId || undefined}
							handleChange={(_n, val) => setStateId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<CityCombobox
							name="ruleCityId"
							value={cityId}
							stateId={stateId || undefined}
							regionId={regionId || undefined}
							handleChange={(_n, val) => setCityId(String(val ?? ''))}
						/>
					</Suspense>
					<Suspense fallback={<InputFallback />}>
						<LocationCombobox
							method="search"
							name="ruleLocationId"
							label="Ubicación específica"
							value={locationId}
							handleChange={(_n, val) => setLocationId(String(val ?? ''))}
						/>
					</Suspense>

					<Suspense fallback={<InputFallback />}>
						<UnidadCombobox
							method="search"
							name="ruleTargetUnidadId"
							label="Unidad destino *"
							value={targetUnidadId}
							handleChange={(_n, val) => setTargetUnidadId(String(val ?? ''))}
						/>
					</Suspense>

					<div className="space-y-1">
						<label htmlFor="rule-order" className="block font-semibold">
							Prioridad (orden)
						</label>
						<input
							id="rule-order"
							type="number"
							value={priorityOrder}
							onChange={event => setPriorityOrder(event.target.value)}
							className="border-border bg-background h-9 w-full rounded-lg border px-2.5 text-xs"
						/>
					</div>

					<label className="flex cursor-pointer items-center gap-2 font-medium sm:col-span-2">
						<input
							type="checkbox"
							checked={isActive}
							onChange={e => setIsActive(e.target.checked)}
							className="accent-azul h-4 w-4 rounded"
						/>
						Regla activa
					</label>
				</div>

				{error && (
					<p role="alert" className="text-destructive font-medium">
						{error}
					</p>
				)}

				<div className="border-border flex justify-end gap-2.5 border-t pt-4">
					<Button
						type="button"
						color="gray"
						size="content"
						buttonSize="medium"
						text="Cancelar"
						onClick={onClose}
					/>
					<Button
						type="submit"
						color="blue"
						size="content"
						buttonSize="medium"
						text={saveMutation.isPending ? 'Guardando...' : 'Guardar regla'}
						disabled={saveMutation.isPending}
						icon={saveMutation.isPending ? <CircleSpinningIcon width={16} /> : undefined}
					/>
				</div>
			</form>
		</div>
	)
})

RoutingRuleFormBody.displayName = 'RoutingRuleFormBody'
