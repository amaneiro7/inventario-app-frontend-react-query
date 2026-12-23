import { lazy, Suspense } from 'react'
import { useCreateLocation } from '@/entities/locations/locations/infra/hook/useCreateLocation'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'
import { LocationFormSkeletonLayout } from '@/entities/locations/locations/infra/ui/LocationFormSkeletonLayout'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'

const LocationInputs = lazy(() =>
	import('@/entities/locations/locations/infra/ui/LocationInputs').then(m => ({
		default: m.LocationInputs
	}))
)
const LocationSearch = lazy(() =>
	import('@/features/location-search/ui/LocationSearch').then(m => ({
		default: m.LocationSearch
	}))
)

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)

export default function FormLocation() {
	const {
		formData,
		mode,
		key,
		errors,
		required,
		disabled,
		isError,
		isLoading,
		isNotFound,
		isSubmitting,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		submitError,
		isConflictError,
		reloadAfterConflict,
		onRetry,
		handleChange,
		handleSite,
		handleSubmit,
		discardChanges
	} = useCreateLocation()
	const hasUpdatePermission = useHasPermission(PERMISSIONS.LOCATIONS.UPDATE)

	// Si estamos en modo 'add', siempre se puede editar.
	// Si estamos en modo 'edit', solo se puede editar si tiene el permiso de UPDATE.
	const canEdit = mode === 'add' || hasUpdatePermission
	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<LocationFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario."
					fallbackVariant="default"
			>
				<FormLayout
					id={key}
					description="Ingrese los datos de la ubicación el cual desea registar."
					isAddForm={mode === 'add'}
					isSubmitting={isSubmitting}
					submitError={submitError}
					submitErrorActionLabel={isConflictError ? 'Recargar datos' : undefined}
					onSubmitErrorAction={
						isConflictError
							? () => {
									void reloadAfterConflict()
								}
							: undefined
					}
					isDirty={hasChanges}
					hasDraft={hasDraft}
					draftSavedAt={draftSavedAt}
					onRestoreDraft={restoreDraft}
					onDiscardDraft={discardDraft}
					isLoading={isLoading}
					lastUpdated={formData?.updatedAt}
					canEdit={canEdit}
					handleSubmit={handleSubmit}
					isError={isError}
					isNotFound={isNotFound}
					onRetry={onRetry}
					reset={mode === 'edit' ? discardChanges : undefined}
					url="/form/location/add"
					border
					searchInput={
						<Suspense fallback={<InputFallback />}>
							<LocationSearch />
						</Suspense>
					}
				>
					<Suspense fallback={<LocationFormSkeletonLayout />}>
						<LocationInputs
							canEdit={canEdit}
							required={required}
							formData={formData}
							disabled={disabled}
							handleChange={handleChange}
							handleSite={handleSite}
							errors={errors}
							mode={mode}
							isLoading={isLoading}
						/>
					</Suspense>
				</FormLayout>
			</ErrorBoundary>
		</Suspense>
	)
}
