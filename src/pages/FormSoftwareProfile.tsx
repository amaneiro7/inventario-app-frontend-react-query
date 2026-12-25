import { lazy, Suspense } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCreateSoftwareProfile } from '@/entities/software/infra/hooks/useCreateSoftwareProfile'
import { SoftwareProfileFormSkeletonLayout } from '@/entities/software/infra/ui/SoftwareProfileFormLayoutSkeleton'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)
const SoftwareProfileInputs = lazy(() =>
	import('@/entities/software/infra/ui/SoftwareProfileInputs').then(m => ({
		default: m.SoftwareProfileInputs
	}))
)

export default function FormSoftwareProfile() {
	const {
		formData,
		key,
		mode,
		errors,
		isError,
		isLoading,
		isNotFound,
		hasChanges,
		isSubmitting,
		submitError,
		isConflictError,
		reloadAfterConflict,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		onRetry,
		handleChange,
		handleSubmit,
		discardChanges
	} = useCreateSoftwareProfile()

	const hasUpdatePermission = useHasPermission(PERMISSIONS.SOFTWARE_PROFILES.UPDATE)
	const canEdit = mode === 'add' || hasUpdatePermission

	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<SoftwareProfileFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario de perfil estándar."
				fallbackVariant="default"
			>
				<FormLayout
					id={key}
					description="Define un paquete base o asociado a cargos/categorías para automatizar instalaciones de software."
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
					hasDraft={hasDraft}
					draftSavedAt={draftSavedAt}
					onRestoreDraft={restoreDraft}
					onDiscardDraft={discardDraft}
					isDirty={hasChanges}
					lastUpdated={formData?.updatedAt}
					isLoading={isLoading}
					handleSubmit={handleSubmit}
					isError={isError}
					isNotFound={isNotFound}
					onRetry={onRetry}
					reset={mode === 'edit' ? discardChanges : undefined}
					url="/form/software-profile/add"
					border
					searchInput={
						<Link
							to="/software?tab=profiles"
							className="text-azul hover:text-azul/80 dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
						>
							<ArrowLeft aria-hidden="true" className="h-4 w-4" />
							<span>Volver a Perfiles Estándar</span>
						</Link>
					}
				>
					<Suspense fallback={<SoftwareProfileFormSkeletonLayout />}>
						<SoftwareProfileInputs
							canEdit={canEdit}
							formData={formData}
							isLoading={isLoading}
							handleChange={handleChange}
							errors={errors}
						/>
					</Suspense>
				</FormLayout>
			</ErrorBoundary>
		</Suspense>
	)
}
