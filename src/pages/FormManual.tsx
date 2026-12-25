import { lazy, Suspense } from 'react'
import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useCreateManual } from '@/entities/knowledgeBase/infra/hooks/useCreateManual'
import { ManualFormSkeletonLayout } from '@/entities/knowledgeBase/infra/ui/ManualFormLayoutSkeleton'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)
const ManualInputs = lazy(() =>
	import('@/entities/knowledgeBase/infra/ui/ManualInputs').then(m => ({
		default: m.ManualInputs
	}))
)

export default function FormManual() {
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
		selectedFile,
		handleFileChange,
		onRetry,
		handleChange,
		handleSubmit,
		discardChanges
	} = useCreateManual()

	const hasUpdatePermission = useHasPermission(PERMISSIONS.MANUALS.UPDATE)
	const canEdit = mode === 'add' || hasUpdatePermission

	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<ManualFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario de manual."
				fallbackVariant="default"
			>
				<FormLayout
					id={key}
					description="Redacta en Markdown, adjunta un archivo PDF o combina ambos en modo Híbrido."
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
					url="/form/manual/add"
					border
					searchInput={
						<Link
							to="/knowledge-base?tab=manuals"
							className="text-azul hover:text-azul/80 dark:text-azul-300 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
						>
							<ArrowLeft aria-hidden="true" className="h-4 w-4" />
							<span>Volver a Manuales</span>
						</Link>
					}
				>
					<Suspense fallback={<ManualFormSkeletonLayout />}>
						<ManualInputs
							canEdit={canEdit}
							isAddMode={mode === 'add'}
							formData={formData}
							isLoading={isLoading}
							selectedFile={selectedFile}
							handleChange={handleChange}
							handleFileChange={handleFileChange}
							errors={errors}
						/>
					</Suspense>
				</FormLayout>
			</ErrorBoundary>
		</Suspense>
	)
}
