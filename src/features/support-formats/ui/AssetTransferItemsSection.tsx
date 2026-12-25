import { DeviceCombobox } from '@/entities/devices/devices/infra/ui/DeviceComboBox'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button, { IconButton } from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { compactFieldControlClass } from '@/shared/ui/Input/CompactField'
import { type AssetTransferItem } from '../model/buildAssetTransferHtml'
import { SupportFormatSection } from './SupportFormatSection'

interface AssetTransferItemsSectionProps {
	selectedDeviceId: string
	isAddingDevice: boolean
	fetchError: string
	items: AssetTransferItem[]
	onSelectDevice: (id: string) => void
	onAddFromInventory: () => void
	onAddManualItem: () => void
	onItemChange: (index: number, field: keyof AssetTransferItem, value: string) => void
	onRemoveItem: (index: number) => void
}

export function AssetTransferItemsSection({
	selectedDeviceId,
	isAddingDevice,
	fetchError,
	items,
	onSelectDevice,
	onAddFromInventory,
	onAddManualItem,
	onItemChange,
	onRemoveItem
}: AssetTransferItemsSectionProps) {
	return (
		<SupportFormatSection>
			<div className="flex flex-wrap items-end justify-between gap-3">
				<div className="min-w-64 flex-1">
					<DeviceCombobox
						name="transferDeviceId"
						value={selectedDeviceId}
						handleChange={(_name, value) => onSelectDevice(String(value ?? ''))}
					/>
				</div>
				<div className="mb-5.5 flex flex-wrap gap-2">
					<Button
						type="button"
						text={isAddingDevice ? 'Cargando...' : 'Agregar del inventario'}
						color="primary"
						size="content"
						buttonSize="medium"
						disabled={!selectedDeviceId || isAddingDevice}
						onClick={onAddFromInventory}
						icon={<Icon name="plus" className="h-3.5 w-3.5" aria-hidden="true" />}
					/>
					<Button
						type="button"
						text="Ítem manual"
						color="blanco"
						size="content"
						buttonSize="medium"
						onClick={onAddManualItem}
						icon={<Icon name="plus" className="h-3.5 w-3.5" aria-hidden="true" />}
					/>
				</div>
			</div>
			{fetchError && (
				<Alert variant="destructive" className="py-2">
					<AlertDescription className="text-xs">{fetchError}</AlertDescription>
				</Alert>
			)}

			<div className="space-y-2">
				{items.length === 0 ? (
					<p className="border-border bg-card text-muted-foreground rounded border border-dashed py-4 text-center text-xs">
						Agrega equipos del inventario o ítems manuales (ej. &quot;3 teclados&quot;,
						&quot;3 mouse&quot;). La planilla imprimirá las filas vacías restantes
						automáticamente.
					</p>
				) : (
					items.map((item, idx) => (
						<div
							key={idx}
							className="grid grid-cols-2 gap-2 sm:grid-cols-[0.9fr_1.4fr_1fr_1fr_1.1fr_auto]"
						>
							<input
								type="text"
								aria-label={`Nº Inventario ítem ${idx + 1}`}
								placeholder="Nº Inventario"
								value={item.numeroInventario}
								onChange={event =>
									onItemChange(idx, 'numeroInventario', event.target.value)
								}
								className={compactFieldControlClass}
							/>
							<input
								type="text"
								aria-label={`Descripción ítem ${idx + 1}`}
								placeholder="Descripción"
								value={item.descripcion}
								onChange={event =>
									onItemChange(idx, 'descripcion', event.target.value)
								}
								className={compactFieldControlClass}
							/>
							<input
								type="text"
								aria-label={`Marca ítem ${idx + 1}`}
								placeholder="Marca"
								value={item.marca}
								onChange={event => onItemChange(idx, 'marca', event.target.value)}
								className={compactFieldControlClass}
							/>
							<input
								type="text"
								aria-label={`Modelo ítem ${idx + 1}`}
								placeholder="Modelo"
								value={item.modelo}
								onChange={event => onItemChange(idx, 'modelo', event.target.value)}
								className={compactFieldControlClass}
							/>
							<input
								type="text"
								aria-label={`Serial ítem ${idx + 1}`}
								placeholder="Serial"
								value={item.serial}
								onChange={event => onItemChange(idx, 'serial', event.target.value)}
								className={compactFieldControlClass}
							/>
							<IconButton
								label={`Eliminar ítem ${idx + 1}`}
								color="blancoRed"
								size="sm"
								onClick={() => onRemoveItem(idx)}
								icon={<Icon name="trash" className="h-3.5 w-3.5" />}
							/>
						</div>
					))
				)}
			</div>
		</SupportFormatSection>
	)
}
