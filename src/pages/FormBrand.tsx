import { lazy, Suspense } from 'react'
import { useCreateBrand } from '@/entities/brand/infra/hooks/useCreateBrand'
import { FormSkeletonLayout } from '@/widgets/FormContainer/FormSkeletonLayout'
import { BrandFormSkeletonLayout } from '@/entities/brand/infra/ui/BrandFormLayoutSkeleton'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { PERMISSIONS } from '@/shared/config/permissions'

const FormLayout = lazy(() =>
	import('@/widgets/FormContainer/FormLayout').then(m => ({ default: m.FormLayout }))
)
const BrandInputs = lazy(() =>
	import('@/entities/brand/infra/ui/BrandInputs').then(m => ({ default: m.BrandInputs }))
)
const BrandSearch = lazy(() =>
	import('@/features/brand-search/ui/BrandSearch').then(m => ({ default: m.BrandSearch }))
)

export default function FormBrand() {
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
		onRetry,
		handleChange,
		handleSubmit,
		discardChanges,
		submitError,
		isConflictError,
		reloadAfterConflict
	} = useCreateBrand()
	const hasUpdatePermission = useHasPermission(PERMISSIONS.BRANDS.UPDATE)

	// Si estamos en modo 'add', siempre se puede editar.
	// Si estamos en modo 'edit', solo se puede editar si tiene el permiso de UPDATE.
	const canEdit = mode === 'add' || hasUpdatePermission
	return (
		<Suspense
			fallback={
				<FormSkeletonLayout border>
					<BrandFormSkeletonLayout />
				</FormSkeletonLayout>
			}
		>
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario."
					fallbackVariant="default"
			>
				<FormLayout
					id={key}
					description="Ingrese los datos de la marca el cual desea registar."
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
					isLoading={isLoading}
					lastUpdated={formData?.updatedAt}
					handleSubmit={handleSubmit}
					isError={isError}
					isNotFound={isNotFound}
					onRetry={onRetry}
					reset={mode === 'edit' ? discardChanges : undefined}
					url="/form/brand/add"
					border
					searchInput={
						<Suspense fallback={<InputFallback />}>
							<BrandSearch />
						</Suspense>
					}
				>
					<Suspense fallback={<BrandFormSkeletonLayout />}>
						<BrandInputs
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
