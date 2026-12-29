import { memo, useCallback, useMemo } from 'react'
import { extractEmployeeTicketDefaults } from '@/entities/ticket/infra/reducers/ticketCreateFormReducer'
import { useTicketPortalCatalog } from '@/entities/ticket/infra/useTicketCatalogQueries'
import { useTicketMyAssetsContext } from '@/entities/ticket/infra/useTicketQueries'
import Button from '@/shared/ui/Button'
import { CircleSpinningIcon } from '@/shared/ui/icon/CircleSpinning'
import { Dialog, type ModalRef } from '@/shared/ui/Modal/Modal'
import { useEffectiveTicketEmployee } from './model/useEffectiveTicketEmployee'
import { useTicketCreateFormState } from './model/useTicketCreateFormState'
import { useTicketCreateSubmit } from './model/useTicketCreateSubmit'
import { useTicketDeviceSelection } from './model/useTicketDeviceSelection'
import { useTicketLocationLookup } from './model/useTicketLocationLookup'
import { useTicketPermissions } from './model/useTicketPermissions'
import { TicketCatalogStep } from './ui/TicketCatalogStep'
import { TicketCreateFormStep } from './ui/TicketCreateFormStep'
import { TicketCreateModalHeader } from './ui/TicketCreateModalHeader'
import type { TicketDto } from '@/entities/ticket/domain/ticket.types'

export type ModeTicketCreateModal = 'portal' | 'console'

interface TicketCreateModalProps {
	dialogRef: React.RefObject<ModalRef | null>
	onClose: () => void
	onCreated?: (ticket: TicketDto) => void
	mode: ModeTicketCreateModal
}

export const TicketCreateModal = memo(
	({ dialogRef, onClose, onCreated, mode }: TicketCreateModalProps) => {
		const {
			user,
			canCreateOnBehalf,
			canLookupEmployees,
			canReadEmployeeDetail
		} = useTicketPermissions({ mode })

		const { data: catalogData, isLoading: isCatalogLoading } = useTicketPortalCatalog(true)
		const { data: myAssets } = useTicketMyAssetsContext(true)

		const areas = useMemo(() => catalogData?.areas ?? [], [catalogData])

		const {
			state,
			dispatch,
			activeAreaId,
			filteredAreas,
			hasThirdPartyEmployee,
			handleSelectTemplate,
			handleSelectAffectedEmployee,
			resetFormState
		} = useTicketCreateFormState(areas)

		const {
			selectedTemplate,
			selectedAreaName,
			selectedCategoryName,
			selectedAffectedEmployee,
			catalogSearch,
			formData,
			dirty,
			errors: formErrors,
			submitError
		} = state

		const { effectiveEmployee } = useEffectiveTicketEmployee({
			user,
			myAssetsEmployee: myAssets?.employee,
			selectedAffectedEmployee,
			hasThirdPartyEmployee,
			canReadEmployeeDetail
		})

		const resolvedContactPhone = dirty.contactPhone
			? formData.contactPhone
			: formData.contactPhone ||
				extractEmployeeTicketDefaults(effectiveEmployee).contactPhone ||
				''

		const resolvedLocationId = dirty.locationId
			? formData.locationId
			: formData.locationId || effectiveEmployee?.locationId || ''

		const {
			locationSearch,
			setLocationSearch,
			locationOptions,
			isLocationsLoading,
			isLocationsFetching,
			employeeSearch,
			setEmployeeSearch,
			employeeResults,
			employeeOptions,
			isEmployeesLoading,
			isEmployeesFetching,
			resetLookups
		} = useTicketLocationLookup({
			enabled: Boolean(selectedTemplate),
			canLookupEmployees,
			canCreateOnBehalf,
			effectiveEmployee,
			selectedAffectedEmployee
		})

		const {
			deviceSearch,
			setDeviceSearch,
			primaryDeviceList,
			locationDeviceList,
			extraSearchedDevices,
			allAvailableDevicesCount,
			singleOwnDeviceId,
			resolvedDeviceId,
			isAffectedDevicesFetching,
			isDeviceSearchFetching,
			resetDeviceSearch
		} = useTicketDeviceSelection({
			enabled: Boolean(selectedTemplate),
			hasThirdPartyEmployee,
			affectedEmployeeId: formData.affectedEmployeeId,
			resolvedLocationId,
			myDevices: myAssets?.myDevices,
			locationDevices: myAssets?.locationDevices,
			dirtyDeviceId: dirty.deviceId,
			formDeviceId: formData.deviceId,
			requiresDevice: Boolean(selectedTemplate?.requiresDevice)
		})

		const handleClose = useCallback(() => {
			resetFormState()
			resetLookups()
			resetDeviceSearch()
			onClose()
		}, [resetFormState, resetLookups, resetDeviceSearch, onClose])

		const { handleSubmit, isSubmitting } = useTicketCreateSubmit({
			selectedTemplate,
			formData,
			resolvedContactPhone,
			resolvedLocationId,
			resolvedDeviceId,
			allAvailableDevicesCount,
			mode,
			canCreateOnBehalf,
			dispatch,
			onSuccessClose: handleClose,
			onCreated
		})

		const showDeviceSection = Boolean(selectedTemplate?.requiresDevice) || mode === 'console'

		return (
			<Dialog ref={dialogRef} ariaLabel="Nueva solicitud de soporte" size="xl">
				<div className="bg-card text-foreground flex max-h-[88vh] flex-col">
					<TicketCreateModalHeader
						hasSelectedTemplate={Boolean(selectedTemplate)}
						areaName={selectedAreaName}
						categoryName={selectedCategoryName}
						templateName={selectedTemplate?.name}
						userId={user?.id}
						onClose={handleClose}
					/>

					<div className="flex-1 overflow-y-auto p-6">
						{!selectedTemplate ? (
							<TicketCatalogStep
								mode={mode}
								catalogSearch={catalogSearch}
								isCatalogLoading={isCatalogLoading}
								areas={areas}
								filteredAreas={filteredAreas}
								activeAreaId={activeAreaId}
								onSearchChange={value =>
									dispatch({ type: 'setCatalogSearch', payload: value })
								}
								onSelectArea={areaId =>
									dispatch({ type: 'selectArea', payload: areaId })
								}
								onSelectTemplate={(areaName, categoryName, template) =>
									handleSelectTemplate(
										areaName,
										categoryName,
										template,
										effectiveEmployee,
										singleOwnDeviceId
									)
								}
							/>
						) : (
							<TicketCreateFormStep
								mode={mode}
								canCreateOnBehalf={canCreateOnBehalf}
								selectedTemplate={selectedTemplate}
								formData={formData}
								formErrors={formErrors}
								submitError={submitError}
								isSubmitting={isSubmitting}
								resolvedContactPhone={resolvedContactPhone}
								resolvedLocationId={resolvedLocationId}
								resolvedDeviceId={resolvedDeviceId}
								hasThirdPartyEmployee={hasThirdPartyEmployee}
								showDeviceSection={showDeviceSection}
								locationSearch={locationSearch}
								locationOptions={locationOptions}
								isLocationsLoading={isLocationsLoading}
								isLocationsFetching={isLocationsFetching}
								employeeSearch={employeeSearch}
								employeeOptions={employeeOptions}
								isEmployeesLoading={isEmployeesLoading}
								isEmployeesFetching={isEmployeesFetching}
								deviceSearch={deviceSearch}
								primaryDeviceList={primaryDeviceList}
								locationDeviceList={locationDeviceList}
								extraSearchedDevices={extraSearchedDevices}
								isAffectedDevicesFetching={isAffectedDevicesFetching}
								isDeviceSearchFetching={isDeviceSearchFetching}
								dispatch={dispatch}
								onLocationSearchChange={setLocationSearch}
								onEmployeeSearchChange={setEmployeeSearch}
								onSelectAffectedEmployee={(_name, nextId) =>
									handleSelectAffectedEmployee(employeeResults, nextId)
								}
								onDeviceSearchChange={setDeviceSearch}
								onSubmit={handleSubmit}
							/>
						)}
					</div>

					{selectedTemplate && (
						<div
							data-tour="ticket-form-submit"
							className="border-border flex flex-wrap items-center justify-end gap-3 border-t px-6 py-4"
						>
							<Button
								type="button"
								color="gray"
								size="content"
								buttonSize="medium"
								text="Cancelar"
								disabled={isSubmitting}
								onClick={handleClose}
							/>
							<Button
								type="submit"
								form="ticket-create-form"
								color="blue"
								size="content"
								buttonSize="medium"
								text={isSubmitting ? 'Creando...' : 'Enviar solicitud'}
								disabled={isSubmitting}
								icon={
									isSubmitting ? <CircleSpinningIcon width={18} /> : undefined
								}
							/>
						</div>
					)}
				</div>
			</Dialog>
		)
	}
)

TicketCreateModal.displayName = 'TicketCreateModal'
