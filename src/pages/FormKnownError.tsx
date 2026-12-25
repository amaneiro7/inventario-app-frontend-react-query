import { lazy, Suspense } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCreateKnownError } from '@/entities/knowledgeBase/infra/hooks/useCreateKnownError'
import { KnownErrorFormSkeletonLayout } from '@/entities/knowledgeBase/infra/ui/KnownErrorFormLayoutSkeleton'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)
const KnownErrorInputs = lazy(() =>
	import('@/entities/knowledgeBase/infra/ui/KnownErrorInputs').then(m => ({
		default: m.KnownErrorInputs
	}))
)

export default function FormKnownError() {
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
	} = useCreateKnownError()

	const hasUpdatePermission = useHasPermission(PERMISSIONS.KNOWN_ERRORS.UPDATE)
	const canEdit = mode === 'add' || hasUpdatePermission

	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<KnownErrorFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario de error conocido."
				fallbackVariant="default"
			>
				<FormLayout
					id={key}
					description="Documenta síntomas, causa raíz, workaround y pasos de resolución verificados."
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
					url="/form/known-error/add"
					border
					searchInput={
						<Link
							to="/knowledge-base?tab=known-errors"
							className="text-azul hover:text-azul/80 dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
						>
							<ArrowLeft aria-hidden="true" className="h-4 w-4" />
							<span>Volver a Errores Conocidos</span>
						</Link>
					}
				>
					<Suspense fallback={<KnownErrorFormSkeletonLayout />}>
						<KnownErrorInputs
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
