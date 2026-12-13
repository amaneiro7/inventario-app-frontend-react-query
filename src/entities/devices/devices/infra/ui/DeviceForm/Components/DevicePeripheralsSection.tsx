import { lazy, memo, useEffect, useMemo, useState } from 'react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger
} from '@/shared/ui/Accordion'
import { Badge } from '@/shared/ui/Badge'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { TransferListItem } from '@/shared/ui/TransferList/TransferListItem'
import Typography from '@/shared/ui/Typography'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { DeviceParentDevice } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import { type DeviceRelationSummary } from '@/entities/devices/devices/domain/dto/Device.dto'

const HelpTooltip = lazy(() =>
	import('@/shared/ui/HelpTooltip').then(m => ({ default: m.HelpTooltip }))
)

interface DevicePeripheralsSectionProps {
	currentDeviceId?: string
	peripheralIds: string[]
	disabled: boolean
	canEdit: boolean
	isLoading: boolean
	initialPeripherals?: DeviceRelationSummary[] | null
	onChangePeripherals: (peripheralIds: string[]) => void
}

export const DevicePeripheralsSection = memo(
	({
		currentDeviceId,
		peripheralIds,
		disabled,
		canEdit,
		isLoading,
		initialPeripherals,
		onChangePeripherals
	}: DevicePeripheralsSectionProps) => {
		const [isOpen, setIsOpen] = useState(false)
		const [inputValue, setInputValue] = useState('')
		const [debouncedSearch] = useDebounce(inputValue, 250)
		const [itemsCache, setItemsCache] = useState<Record<string, DeviceRelationSummary>>({})

		useEffect(() => {
			if (!initialPeripherals?.length) return
			setItemsCache(prev => {
				const next = { ...prev }
				for (const item of initialPeripherals) {
					next[item.id] = item
				}
				return next
			})
		}, [initialPeripherals])

		const query: DeviceBaseFilters = useMemo(() => {
			if (debouncedSearch) {
				return {
					serial: debouncedSearch,
					pageSize: 25,
					orderBy: 'categoryId'
				}
			}
			return {
				pageSize: 30,
				orderBy: 'categoryId'
			}
		}, [debouncedSearch])

		const { data: devices, isLoading: isSearching } = useGetAllDevicesInputSearch(query, {
			enabled: isOpen && !disabled
		})

		const options = useMemo(() => {
			const rawOptions = devices?.data ?? []
			return rawOptions.filter(device => {
				const isDisposed =
					device.statusId === StatusOptions.PORDESINCORPORAR ||
					device.statusId === StatusOptions.DESINCORPORADO
				return (
					device.id !== currentDeviceId &&
					!peripheralIds.includes(device.id) &&
					DeviceParentDevice.isPeripheralCategory(device.categoryId) &&
					!isDisposed
				)
			})
		}, [devices, currentDeviceId, peripheralIds])

		const handleAddPeripheral = (_name: string, selectedId: string) => {
			if (!selectedId || peripheralIds.includes(selectedId)) return

			const matched = options.find(opt => opt.id === selectedId)
			if (matched) {
				setItemsCache(prev => ({ ...prev, [matched.id]: matched }))
			}
			setInputValue('')
			onChangePeripherals([...peripheralIds, selectedId])
		}

		const handleRemovePeripheral = (idToRemove: string) => {
			onChangePeripherals(peripheralIds.filter(id => id !== idToRemove))
		}

		return (
			<Accordion
				type="single"
				collapsible
				value={isOpen ? 'peripherals' : ''}
				onValueChange={value => setIsOpen(value === 'peripherals')}
				className="mt-2 rounded-md border border-slate-200 px-4"
			>
				<AccordionItem value="peripherals" className="border-b-0">
					<AccordionTrigger className="cursor-pointer py-3 text-sm font-semibold hover:no-underline">
						<div className="flex items-center gap-2">
							<span>Periféricos vinculados</span>
							<Badge variant={peripheralIds.length > 0 ? 'azul' : 'outline'}>
								{peripheralIds.length}
							</Badge>
						</div>
					</AccordionTrigger>
					<AccordionContent className="space-y-3 pt-1">
						<div className="flex items-start gap-2">
							<Combobox
								id="device-peripheralIds"
								label="Agregar periférico (buscar por serial)"
								value=""
								inputValue={inputValue}
								name="peripheralIds"
								disabled={disabled}
								readOnly={!canEdit}
								isLoading={isLoading}
								loading={isSearching}
								clearButton={false}
								options={options}
								onInputChange={setInputValue}
								onChangeValue={handleAddPeripheral}
								displayAccessor="serial"
								renderOption={DeviceRenderOption}
							/>
							<HelpTooltip text="Busca monitores, teclados, mouses o accesorios por serial para vincularlos a esta computadora. Heredarán su usuario y ubicación." />
						</div>

						{disabled && (
							<Typography variant="p" option="tiny" color="gris">
								No se pueden vincular periféricos mientras el equipo esté en almacén o desincorporado.
							</Typography>
						)}

						{peripheralIds.length === 0 ? (
							<Typography variant="p" option="tiny" color="gris" className="py-1">
								No hay periféricos vinculados a este equipo.
							</Typography>
						) : (
							<ul className="max-h-48 divide-y divide-slate-200 overflow-y-auto rounded-md border border-slate-200">
								{peripheralIds.map(id => {
									const item = itemsCache[id]
									const title = item?.serial ?? id
									const details = [
										item?.category?.name,
										item?.activo ? `Activo: ${item.activo}` : undefined
									]
										.filter(Boolean)
										.join(' · ')

									return (
										<TransferListItem
											key={id}
											id={id}
											name={title}
											description={details || undefined}
											readOnly={!canEdit || disabled}
											onRemove={handleRemovePeripheral}
										/>
									)
								})}
							</ul>
						)}
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		)
	}
)

DevicePeripheralsSection.displayName = 'DevicePeripheralsSection'
