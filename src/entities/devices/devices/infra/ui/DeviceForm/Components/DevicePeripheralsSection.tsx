import { memo, useMemo, useState } from 'react'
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
import { cn } from '@/shared/lib/utils'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { DeviceParentDevice } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import { StatusOptions } from '@/entities/status/status/domain/entity/StatusOptions'
import { OrderTypes } from '@/entities/shared/domain/criteria/OrderType'
import { HelpTooltip } from '@/shared/ui/HelpTooltip';
import type { Highlight } from '@/shared/ui/Input/Combobox/RenderOption/RenderComboboxOption'
import type { DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import type {
	DeviceDto,
	DeviceRelationSummary
} from '@/entities/devices/devices/domain/dto/Device.dto'

type PeripheralFilterType = 'all' | 'monitor' | 'printer' | 'finantialPrinter' | 'parts'

type CachedPeripheral = DeviceRelationSummary & {
	parentDevice?: DeviceRelationSummary | null
}

const PERIPHERAL_FILTER_OPTIONS: { value: PeripheralFilterType; label: string }[] = [
	{ value: 'all', label: 'Todos' },
	{ value: 'monitor', label: 'Monitores y Televisores' },
	{ value: 'printer', label: 'Impresoras' },
	{ value: 'finantialPrinter', label: 'Impresoras Financieras' },
	{ value: 'parts', label: 'Accesorios' }
]

const createPeripheralRenderOption = (currentDeviceId?: string) =>
	function PeripheralRenderOption<O>({
		option,
		inputValue,
		highlight
	}: {
		option: O
		inputValue?: string
		highlight: Highlight<O>
	}) {
		const opt = option as unknown as DeviceDto
		const isAssignedElsewhere = Boolean(
			opt.parentDeviceId && opt.parentDeviceId !== currentDeviceId
		)

		return (
			<div className="space-y-0.5">
				<DeviceRenderOption option={option} inputValue={inputValue} highlight={highlight} />
				{isAssignedElsewhere && (
					<p className="text-[11px] font-medium text-amber-700">
						Vinculado a: {opt.parentDevice?.serial ?? 'otra PC'} (se reasignará)
					</p>
				)}
			</div>
		)
	}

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
		const [peripheralFilter, setPeripheralFilter] = useState<PeripheralFilterType>('monitor')
		const [inputValue, setInputValue] = useState('')
		const [debouncedSearch] = useDebounce(inputValue, 250)
		const [addedItemsCache, setAddedItemsCache] = useState<Record<string, CachedPeripheral>>({})

		const itemsCache = useMemo(() => {
			const next: Record<string, CachedPeripheral> = { ...addedItemsCache }
			if (initialPeripherals?.length) {
				for (const item of initialPeripherals) {
					next[item.id] = { ...item, ...next[item.id] }
				}
			}
			return next
		}, [addedItemsCache, initialPeripherals])

		const query: DeviceBaseFilters = useMemo(() => {
			const defaultQuery =
				peripheralFilter === 'monitor' || peripheralFilter === 'parts' || peripheralFilter === 'finantialPrinter' || peripheralFilter === 'printer'
					? peripheralFilter
					: undefined

			if (debouncedSearch) {
				return {
					...(defaultQuery ? { defaultQuery } : {}),
					serial: debouncedSearch,
					pageSize: 25
				}
			}

			return {
				...(defaultQuery ? { defaultQuery } : {}),
				pageSize: 30,
				orderBy: 'categoryId',
				orderType: peripheralFilter === 'all' ? OrderTypes.DESC : OrderTypes.ASC
			}
		}, [debouncedSearch, peripheralFilter])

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

		const renderOption = useMemo(
			() => createPeripheralRenderOption(currentDeviceId),
			[currentDeviceId]
		)

		const handleAddPeripheral = (_name: string, selectedId: string) => {
			if (!selectedId || peripheralIds.includes(selectedId)) return

			const matched = options.find(opt => opt.id === selectedId)
			if (matched) {
				setAddedItemsCache(prev => ({ ...prev, [matched.id]: matched }))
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
						<div className="flex flex-wrap items-center gap-1.5">
							{PERIPHERAL_FILTER_OPTIONS.map(option => {
								const isActive = peripheralFilter === option.value
								return (
									<button
										key={option.value}
										type="button"
										disabled={disabled || !canEdit}
										onClick={() => setPeripheralFilter(option.value)}
										className={cn(
											'cursor-pointer rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50',
											isActive
												? 'border-azul bg-azul text-white'
												: 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
										)}
									>
										{option.label}
									</button>
								)
							})}
						</div>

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
								renderOption={renderOption}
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
							<ul className="divide-border border-border max-h-48 divide-y overflow-y-auto rounded-md border">
								{peripheralIds.map(id => {
									const item = itemsCache[id]
									const title = item?.serial ?? id
									const details = [
										item?.category?.name,
										item?.activo ? `Activo: ${item.activo}` : undefined
									]
										.filter(Boolean)
										.join(' · ')
									const reassignmentBadge =
										item?.parentDeviceId && item.parentDeviceId !== currentDeviceId
											? `Se reasignará de ${item.parentDevice?.serial ?? 'otra PC'}`
											: undefined

									return (
										<TransferListItem
											key={id}
											id={id}
											name={title}
											url={`/form/device/edit/${id}`}
											badge={reassignmentBadge}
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
