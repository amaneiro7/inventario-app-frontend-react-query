import { Monitor, Plus } from 'lucide-react'
import { useDeviceTransferList } from '../model/useDeviceTransferList'
import { Alert, AlertDescription, AlertTitle } from '@/shared/ui/Alert'
import { Combobox } from '@/shared/ui/Input/Combobox'
import Typography from '@/shared/ui/Typography'
import { TransferListItem } from '@/shared/ui/TransferList/TransferListItem'
import { DeviceRenderOption } from '@/shared/ui/Input/Combobox/RenderOption/DeviceRenderOption'
import { InitialDeviceLoader } from './InitialDeviceLoader'
import { type DeviceDto } from '../../../entities/devices/devices/domain/dto/Device.dto'

interface DeviceTransferListProps {
	value?: DeviceDto['id'][]
	name: string
	error?: string
	required?: boolean
	disabled?: boolean
	readonly?: boolean
	isLoading?: boolean
	onAddDevice: (name: 'addDevice', value: string) => void
	onAddDevices?: (name: 'addDevices', value: string[]) => void
	onRemoveDevice: (name: 'removeDevice', value: string) => void
}

const DEVICES_DEFAULT_ITEMS: DeviceDto['id'][] = []

export function DeviceTransferList({
	value: devices = DEVICES_DEFAULT_ITEMS,
	name,
	error = '',
	required = false,
	disabled = false,
	readonly = false,
	isLoading = false,
	onAddDevice,
	onAddDevices,
	onRemoveDevice
}: DeviceTransferListProps) {
	const {
		availableOptions,
		inputValue,
		selectedDevicesData,
		suggestedPeripherals,
		loading,
		isFetchingLinked,
		missingInitialIds,
		autoIncludePeripherals,
		setAutoIncludePeripherals,
		handleAddDevice,
		handleAddSuggestedPeripheral,
		handleAddAllSuggestedPeripherals,
		handleInitialDeviceLoad,
		handleRemoveDevice,
		setInputValue
	} = useDeviceTransferList({
		devices,
		onAddDevice,
		onAddDevices,
		onRemoveDevice
	})

	return (
		<>
			{missingInitialIds.map(id => (
				<InitialDeviceLoader key={id} id={id} onLoad={handleInitialDeviceLoad} />
			))}

			{!readonly && (
				<label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
					<input
						type="checkbox"
						checked={autoIncludePeripherals}
						onChange={event => setAutoIncludePeripherals(event.target.checked)}
						className="accent-azul h-3.5 w-3.5 rounded"
					/>
					<span>
						Incluir periféricos vinculados automáticamente al seleccionar un equipo
					</span>
					{isFetchingLinked && (
						<span className="text-azul dark:text-azul-300 text-[11px]">
							(Buscando vínculos...)
						</span>
					)}
				</label>
			)}

			<div className="grid items-start justify-between gap-4 md:grid-cols-2">
				<Combobox
					id="transfer-list-device"
					label="Lista de Dispositivos"
					value=""
					inputValue={inputValue}
					name={name}
					required={required}
					disabled={disabled}
					error={!!error}
					errorMessage={error}
					loading={loading}
					isLoading={isLoading}
					options={availableOptions}
					autoClosePopover={false}
					onInputChange={setInputValue}
					onChangeValue={(_name, value) => {
						void handleAddDevice(value)
					}}
					displayAccessor="serial"
					readOnly={readonly}
					renderOption={DeviceRenderOption}
				/>
				<div className="border-border bg-card overflow-hidden rounded-lg border shadow-sm dark:shadow-black/30">
					<Typography color="white" className="bg-azul w-full rounded-t px-4 py-2">
						Dispositivos Seleccionados
					</Typography>
					{devices.length > 0 ? (
						<ul className="flex w-full flex-col rounded">
							{devices.map(deviceId => {
								const device = selectedDevicesData.get(deviceId)

								if (!device) {
									return (
										<TransferListItem
											key={deviceId}
											id={deviceId}
											name="Cargando..."
											onRemove={handleRemoveDevice}
										/>
									)
								}

								const relationDescription = device.parentDevice
									? `Vinculado a: ${device.parentDevice.serial ?? 'Equipo principal'}`
									: device.peripherals && device.peripherals.length > 0
										? `${device.peripherals.length} periférico(s) vinculado(s)`
										: undefined

								return (
									<TransferListItem
										key={deviceId}
										isLoading={isLoading}
										id={deviceId}
										readOnly={readonly}
										url={`/form/device/edit/${deviceId}`}
										name={`${device.category.name} - ${device.model.name} - ${device.serial ? device.serial : 'Sin serial'}`}
										description={relationDescription}
										onRemove={handleRemoveDevice}
									/>
								)
							})}
						</ul>
					) : (
						<Typography className="p-2" variant="p" color="gris">
							No se han seleccionado dispositivos.
						</Typography>
					)}
				</div>
			</div>

			{!readonly && suggestedPeripherals.length > 0 && (
				<Alert className="mt-3 border-sky-300 bg-sky-50 text-sky-900 dark:border-sky-900/60 dark:bg-sky-950/40 dark:text-sky-100">
					<Monitor className="h-4 w-4 text-sky-700! dark:text-sky-400!" />
					<AlertTitle className="flex flex-wrap items-center justify-between gap-2">
						<span>Equipos y periféricos vinculados detectados</span>
						{suggestedPeripherals.length > 1 && (
							<button
								type="button"
								onClick={handleAddAllSuggestedPeripherals}
								className="inline-flex cursor-pointer items-center gap-1 rounded-md bg-sky-700 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-sky-800"
							>
								<Plus className="h-3.5 w-3.5" />
								<span>Agregar todos ({suggestedPeripherals.length})</span>
							</button>
						)}
					</AlertTitle>
					<AlertDescription className="mt-1.5 space-y-2">
						<p>
							Se detectaron dispositivos vinculados a los equipos seleccionados que
							aún no están en este envío:
						</p>
						<ul className="space-y-1.5">
							{suggestedPeripherals.map(item => (
								<li
									key={item.id}
									className="flex flex-wrap items-center justify-between gap-2 rounded border border-sky-200 bg-white/80 px-2.5 py-1.5 text-xs dark:border-sky-900/60 dark:bg-slate-900/70"
								>
									<span>
										<strong>{item.categoryName}</strong> · {item.serial}{' '}
										<span className="text-sky-700 dark:text-sky-300">
											(
											{item.relationType === 'peripheral'
												? `vinculado a ${item.relatedToSerial}`
												: `equipo principal de ${item.relatedToSerial}`}
											)
										</span>
									</span>
									<button
										type="button"
										onClick={() => handleAddSuggestedPeripheral(item.id)}
										className="inline-flex cursor-pointer items-center gap-1 rounded border border-sky-300 bg-white px-2 py-0.5 font-medium text-sky-800 transition-colors hover:bg-sky-100 dark:border-sky-800 dark:bg-slate-800 dark:text-sky-200 dark:hover:bg-sky-900/60"
									>
										<Plus className="h-3 w-3" />
										<span>Agregar</span>
									</button>
								</li>
							))}
						</ul>
					</AlertDescription>
				</Alert>
			)}
		</>
	)
}
