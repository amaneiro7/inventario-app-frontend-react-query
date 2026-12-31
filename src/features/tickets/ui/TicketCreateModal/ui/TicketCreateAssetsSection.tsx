import { memo } from 'react'
import type { TicketContextDeviceDto } from '@/entities/ticket/domain/ticket.types'
import type { TicketTemplateDto } from '@/entities/ticket/domain/ticketCatalog.types'
import type { TicketCreateFormAction } from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Icon } from '@/shared/ui/icon/Icon'
import { Combobox } from '@/shared/ui/Input/Combobox'
import { FloatingSelect } from '@/shared/ui/Input/FloatingSelect'
import { Input } from '@/shared/ui/Input/Input'
import { formatContextDeviceLabel } from '../utils/formatContextDeviceLabel'

interface ComboboxOption {
	id: string
	name: string
}

interface TicketCreateAssetsSectionProps {
	selectedTemplate: TicketTemplateDto
	formErrors: Record<string, string>
	resolvedLocationId: string
	resolvedDeviceId: string
	hasThirdPartyEmployee: boolean
	showDeviceSection: boolean
	locationSearch: string
	locationOptions: ComboboxOption[]
	isLocationsLoading: boolean
	isLocationsFetching: boolean
	deviceSearch: string
	primaryDeviceList: TicketContextDeviceDto[]
	locationDeviceList: TicketContextDeviceDto[]
	extraSearchedDevices: TicketContextDeviceDto[]
	isAffectedDevicesFetching: boolean
	isDeviceSearchFetching: boolean
	dispatch: React.Dispatch<TicketCreateFormAction>
	onLocationSearchChange: (value: string) => void
	onDeviceSearchChange: (value: string) => void
}

export const TicketCreateAssetsSection = memo(
	({
		selectedTemplate,
		formErrors,
		resolvedLocationId,
		resolvedDeviceId,
		hasThirdPartyEmployee,
		showDeviceSection,
		locationSearch,
		locationOptions,
		isLocationsLoading,
		isLocationsFetching,
		deviceSearch,
		primaryDeviceList,
		locationDeviceList,
		extraSearchedDevices,
		isAffectedDevicesFetching,
		isDeviceSearchFetching,
		dispatch,
		onLocationSearchChange,
		onDeviceSearchChange
	}: TicketCreateAssetsSectionProps) => (
		<div
			data-tour="ticket-form-assets"
			className="border-border space-y-4 rounded-xl border border-dashed p-4"
		>
			<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
				<Combobox
					id="ticket-context-location"
					name="locationId"
					label="Ubicación / Sede"
					value={resolvedLocationId}
					options={locationOptions}
					inputValue={locationSearch}
					required={selectedTemplate.requiresLocation}
					error={Boolean(formErrors.locationId)}
					errorMessage={formErrors.locationId}
					loading={isLocationsLoading || isLocationsFetching}
					displayAccessor="name"
					onInputChange={onLocationSearchChange}
					onChangeValue={(_name, value) =>
						dispatch({
							type: 'setField',
							payload: {
								field: 'locationId',
								value: value ?? ''
							}
						})
					}
				/>

				{showDeviceSection && (
					<Input
						id="ticket-device-search"
						name="deviceSearch"
						type="search"
						label="Buscar otro equipo"
						placeholder="Serial, activo o hostname (mín. 3 chars)"
						value={deviceSearch}
						leftIcon={
							isDeviceSearchFetching ? (
								<CircleSpinningIcon width={14} />
							) : (
								<Icon
									name="search"
									className="text-muted-foreground h-4 w-4"
									aria-hidden="true"
								/>
							)
						}
						onChange={event => onDeviceSearchChange(event.target.value)}
					/>
				)}
			</div>

			{showDeviceSection && (
				<div className="space-y-1.5">
					<FloatingSelect
						id="ticket-context-device"
						name="deviceId"
						label="Equipo afectado"
						value={resolvedDeviceId}
						required={selectedTemplate.requiresDevice}
						disabled={isAffectedDevicesFetching}
						onChange={event =>
							dispatch({
								type: 'setField',
								payload: {
									field: 'deviceId',
									value: event.target.value
								}
							})
						}
					>
						<option value="">
							{isAffectedDevicesFetching
								? 'Cargando equipos...'
								: 'Seleccionar equipo...'}
						</option>

						{primaryDeviceList.length > 0 && (
							<optgroup
								label={
									hasThirdPartyEmployee
										? 'Equipos del empleado afectado'
										: 'Mis equipos'
								}
							>
								{primaryDeviceList.map(dev => (
									<option key={dev.id} value={dev.id}>
										{formatContextDeviceLabel(dev)}
									</option>
								))}
							</optgroup>
						)}

						{locationDeviceList.length > 0 && (
							<optgroup label="Equipos en mi ubicación">
								{locationDeviceList.map(dev => (
									<option key={dev.id} value={dev.id}>
										{formatContextDeviceLabel(dev)}
									</option>
								))}
							</optgroup>
						)}

						{extraSearchedDevices.length > 0 && (
							<optgroup label="Resultados de búsqueda">
								{extraSearchedDevices.map(dev => (
									<option key={dev.id} value={dev.id}>
										{formatContextDeviceLabel(dev)}
									</option>
								))}
							</optgroup>
						)}
					</FloatingSelect>

					{formErrors.deviceId && (
						<p role="alert" className="text-destructive text-xs font-medium">
							{formErrors.deviceId}
						</p>
					)}

					{deviceSearch.trim().length > 0 && deviceSearch.trim().length < 3 && (
						<p className="text-muted-foreground text-[11px]">
							Escribe al menos 3 caracteres para buscar por serial, activo o hostname.
						</p>
					)}
				</div>
			)}
		</div>
	)
)

TicketCreateAssetsSection.displayName = 'TicketCreateAssetsSection'
