import {  memo, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { useDebounce } from '@/shared/lib/hooks/useDebounce'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { useGetAllDevicesInputSearch } from '@/entities/devices/devices/infra/hook/useGetAllDevicesInputSearch'
import { DeviceParentDevice } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'
import Typography from '@/shared/ui/Typography'
import { Icon } from '@/shared/ui/icon/Icon'
import { CloseIcon } from '@/shared/ui/icon/CloseIcon'
import { HelpTooltip } from '@/shared/ui/HelpTooltip';
import type { DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'
import type {
	DeviceDto,
	DeviceRelationSummary
} from '@/entities/devices/devices/domain/dto/Device.dto'
import type { ParentDeviceValidationContext } from '@/entities/devices/devices/domain/value-object/DeviceParentDevice'



interface DeviceParentSectionProps {
	currentDeviceId?: string
	value: string
	error: string
	disabled: boolean
	canEdit: boolean
	isLoading: boolean
	initialParentDevice?: DeviceRelationSummary | null
	onSelectParent: (params: {
		value: string
		parentDevice?: (ParentDeviceValidationContext & { typeOfSiteId?: string }) | null
	}) => Promise<void>
}

export const DeviceParentSection = memo(
	({
		currentDeviceId,
		value,
		error,
		disabled,
		canEdit,
		isLoading,
		initialParentDevice,
		onSelectParent
	}: DeviceParentSectionProps) => {
		const [inputValue, setInputValue] = useState('')
		const [debouncedSearch] = useDebounce(inputValue, 250)
		const [lastMatchedDevice, setLastMatchedDevice] = useState<
			DeviceDto | DeviceRelationSummary | null
		>(initialParentDevice ?? null)

		const query: DeviceBaseFilters = useMemo(() => {
			if (debouncedSearch) {
				return {
					defaultQuery: 'computer',
					serial: debouncedSearch,
					pageSize: 15,
					orderBy: 'serial'
				}
			}
			if (value) {
				return {
					defaultQuery: 'computer',
					id: value,
					pageSize: 10
				}
			}
			return {
				defaultQuery: 'computer',
				pageSize: 15,
				orderBy: 'serial'
			}
		}, [debouncedSearch, value])

		const { data: devices, isLoading: isSearching } = useGetAllDevicesInputSearch(query, {
			enabled: !disabled || Boolean(value)
		})

		const options = useMemo(() => {
			const rawOptions = devices?.data ?? []
			return rawOptions.filter(
				device =>
					device.id !== currentDeviceId && !DeviceParentDevice.isBlockedStatus(device.statusId)
			)
		}, [devices, currentDeviceId])

		const selectedDevice = useMemo<DeviceDto | DeviceRelationSummary | null>(() => {
			if (!value) return null
			return (
				options.find(opt => opt.id === value) ??
				(lastMatchedDevice?.id === value ? lastMatchedDevice : null) ??
				(initialParentDevice?.id === value ? initialParentDevice : null)
			)
		}, [value, options, lastMatchedDevice, initialParentDevice])

		const selectedComputerName =
			selectedDevice && 'computer' in selectedDevice
				? (selectedDevice as DeviceDto).computer?.computerName
				: undefined

		const handleComboboxChange = (_name: string, selectedId: string) => {
			if (!selectedId) {
				setLastMatchedDevice(null)
				void onSelectParent({ value: '', parentDevice: null })
				return
			}

			const matched = options.find(opt => opt.id === selectedId)
			if (matched) {
				setLastMatchedDevice(matched)
				void onSelectParent({
					value: matched.id,
					parentDevice: {
						categoryId: matched.categoryId,
						statusId: matched.statusId,
						employeeId: matched.employeeId,
						locationId: matched.locationId,
						typeOfSiteId: matched.location?.typeOfSiteId
					}
				})
				return
			}

			void onSelectParent({ value: selectedId })
		}

		return (
			<div className="space-y-3">
				<div className="flex items-start gap-2">
					<Combobox
						id="device-parentDeviceId"
						label="Equipo principal (Computadora)"
						value={value}
						inputValue={inputValue}
						name="parentDeviceId"
						disabled={disabled}
						readOnly={!canEdit}
						isLoading={isLoading}
						loading={isSearching}
						error={!!error}
						errorMessage={error}
						options={options}
						onInputChange={setInputValue}
						onChangeValue={handleComboboxChange}
						displayAccessor="serial"
						renderOption={DeviceRenderOption}
					/>
					<HelpTooltip text="Computadora, laptop o servidor al que está conectado este periférico. Al vincularlo, hereda automáticamente su empleado y ubicación." />
				</div>

				{disabled && (
					<Typography variant="p" option="tiny" color="gris">
						Disponible solo cuando el periférico está operativo (no en almacén o desincorporado).
					</Typography>
				)}

				{value && selectedDevice && (
					<div className="border-border flex items-center justify-between rounded-md border bg-slate-50 px-3 py-2 dark:bg-slate-900/60">
						<div className="flex items-center gap-2.5">
							<Icon
								name="computer"
								className="text-azul dark:text-azul-300 h-4 w-4 shrink-0"
							/>
							<div className="text-xs">
								<p className="text-foreground font-semibold">
									{selectedDevice.serial ?? 'Sin serial'}
									{selectedComputerName ? ` · ${selectedComputerName}` : ''}
								</p>
								<p className="text-muted-foreground">
									{selectedDevice.activo ? `Activo: ${selectedDevice.activo}` : 'Sin activo'}
									{selectedDevice.category?.name ? ` · ${selectedDevice.category.name}` : ''}
								</p>
							</div>
						</div>

						<div className="flex items-center gap-1">
							<Link
								to={`/form/device/edit/${selectedDevice.id}`}
								title="Abrir equipo principal"
								className="text-azul dark:text-azul-300 rounded-full p-1 transition-colors hover:bg-slate-200 dark:hover:bg-slate-800"
							>
								<ExternalLink className="h-4 w-4" />
							</Link>
							{canEdit && !disabled && (
								<button
									type="button"
									onClick={() => handleComboboxChange('parentDeviceId', '')}
									title="Desvincular equipo principal"
									className="text-muted-foreground hover:text-foreground cursor-pointer rounded-full p-1 transition-colors hover:bg-slate-200 dark:hover:bg-slate-800"
								>
									<CloseIcon className="h-4 w-4" />
								</button>
							)}
						</div>
					</div>
				)}
			</div>
		)
	}
)

DeviceParentSection.displayName = 'DeviceParentSection'
