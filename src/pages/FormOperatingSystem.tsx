import { lazy, Suspense } from 'react'
import { useCreateOperatingSystem } from '@/entities/devices/features/operatingSystem/operatingSystem/infra/hook/useCreateOperatingSystem'
import { OperatingSystemFormSkeletonLayout } from '@/entities/devices/features/operatingSystem/operatingSystem/infra/ui/OperatingSystemFormLayoutSkeleton'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { WidgetErrorFallback } from '@/shared/ui/ErrorBoundary/WidgetErrorFallback'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'

const OperatingSystemInputs = lazy(() =>
	import(
		'@/entities/devices/features/operatingSystem/operatingSystem/infra/ui/OperatingSystemInputs'
	).then(m => ({
		default: m.OperatingSystemInputs
	}))
)

const OperatingSystemSearch = lazy(() =>
	import('@/features/operating-system-search/ui/OperatingSystemSearch').then(m => ({
		default: m.OperatingSystemSearch
	}))
)

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)

const formErrorFallback = ({ onReset }: { onReset: () => void }) => (
	<WidgetErrorFallback
		onReset={onReset}
		variant="default"
		message="No se pudo cargar el formulario de sistema operativo."
	/>
)

export default function FormOperatingSystem() {
	const {
		formData,
		key,
		mode,
		errors,
		disabled,
		required,
		isError,
		isLoading,
		isNotFound,
		hasChanges,
		isSubmitting,
		submitError,
		isConflictError,
		reloadAfterConflict,
		onRetry,
		handleChange,
		handleSubmit,
		discardChanges
	} = useCreateOperatingSystem()

	const hasUpdatePermission = useHasPermission(PERMISSIONS.OPERATING_SYSTEM.UPDATE)
	const canEdit = mode === 'add' || hasUpdatePermission

	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<OperatingSystemFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary fallback={formErrorFallback}>
				<FormLayout
					id={key}
					description="Ingrese los datos de la versión de sistema operativo que desea registrar."
					isAddForm={mode === 'add'}
					canEdit={canEdit}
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
					lastUpdated={formData?.updatedAt}
					isLoading={isLoading}
					handleSubmit={handleSubmit}
					isError={isError}
					isNotFound={isNotFound}
					onRetry={onRetry}
					reset={mode === 'edit' ? discardChanges : undefined}
					url="/form/operating-system/add"
					border
					searchInput={
						<Suspense fallback={<InputFallback />}>
							<OperatingSystemSearch />
						</Suspense>
					}
				>
					<Suspense fallback={<OperatingSystemFormSkeletonLayout />}>
						<OperatingSystemInputs
							isLoading={isLoading}
							formData={formData}
							canEdit={canEdit}
							disabled={disabled}
							required={required}
							handleChange={handleChange}
							errors={errors}
						/>
					</Suspense>
				</FormLayout>
			</ErrorBoundary>
		</Suspense>
	)
}
