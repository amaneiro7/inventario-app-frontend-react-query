import { lazy, Suspense } from 'react'
import { useCreateEmployee } from '@/entities/employee/employee/infra/hook/useCreateEmployee'
import { AsignDevicesSkeleton } from '@/widgets/AsignDevices/AsignDevicesSkeleton'
import { SignatureGeneratorSkeleton } from '@/widgets/SignatureGenerator/components/SignatureGeneratorSkeleton'
import { EmployeeFormSkeletonLayout } from '@/entities/employee/employee/infra/ui/EmployeeForm/EmployeeFormLayoutSkeleton'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { useHasPermission } from '@/features/auth/hook/useHasPermission'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
import { RoleOptions } from '@/entities/role/domain/entity/RoleOptions'
import { PERMISSIONS } from '@/shared/config/permissions'
import { HistoryTimelineSkeleton } from '@/widgets/HistoryTimeline/ui/HistoryTimelineSkeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { FormLayout } from '@/widgets/FormContainer/FormLayout'

const EmployeeSearch = lazy(() =>
	import('@/features/employee-search/ui/EmployeeSearch').then(m => ({
		default: m.EmployeeSearch
	}))
)
const EmployeeInputs = lazy(() =>
	import('@/entities/employee/employee/infra/ui/EmployeeForm/EmployeeInputs').then(m => ({
		default: m.EmployeeInputs
	}))
)
const AsignDevices = lazy(() =>
	import('@/widgets/AsignDevices').then(m => ({ default: m.AsignDevices }))
)
const SignatureGenerator = lazy(() =>
	import('@/widgets/SignatureGenerator').then(m => ({ default: m.SignatureGenerator }))
)
const EmployeeHistoryTimeline = lazy(() =>
	import('@/widgets/HistoryTimeline/ui/EmployeeHistoryTimeline').then(m => ({
		default: m.EmployeeHistoryTimeline
	}))
)

export default function FormEmployee() {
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
		employeeData,
		isSubmitting,
		hasChanges,
		hasDraft,
		draftSavedAt,
		restoreDraft,
		discardDraft,
		helpers,
		submitError,
		isConflictError,
		reloadAfterConflict,
		onRetry,
		handleChange,
		handleSubmit,
		discardChanges,
		handleAddPhones,
		handleClearFirstPhone,
		handlePhoneChange,
		handleRemovePhones
	} = useCreateEmployee()
	const hasUpdatePermission = useHasPermission(PERMISSIONS.EMPLOYEES.UPDATE)
	const hasImmutableFieldsPermission = useHasPermission(
		PERMISSIONS.EMPLOYEES.EDIT_IMMUTABLE_FIELDS
	)
	const userRoleId = useAuthStore(state => state.user?.roleId)

	// Si estamos en modo 'add', siempre se puede editar.
	// Si estamos en modo 'edit', solo se puede editar si tiene el permiso de UPDATE.
	const canEdit = mode === 'add' || hasUpdatePermission
	const canEditImmutableFields =
		hasImmutableFieldsPermission || userRoleId === RoleOptions.ADMIN
	return (
		<Tabs defaultValue="form" className="h-full space-y-4">
			<DetailsBoxWrapper position="start">
				<TabsList className="w-fit">
					<TabsTrigger value="form">Formulario</TabsTrigger>
					{mode === 'edit' && (
						<>
							<TabsTrigger value="asignDevice">Dispositivos asignados</TabsTrigger>
							<TabsTrigger value="signatureGenerator">Generador de firma</TabsTrigger>
							<TabsTrigger value="history">Historial</TabsTrigger>
						</>
					)}
				</TabsList>
			</DetailsBoxWrapper>
			{/* El contenido de cada pestaña se carga de forma condicional para optimizar el
			rendimiento y evitar cargar componentes innecesarios. // Formulario */}
			<TabsContent value="form" className="space-y-4">
				<ErrorBoundary
					fallbackMessage="No se pudo cargar el formulario."
					fallbackVariant="default"
				>
					<FormLayout
							id={key}
							description="Ingrese los datos del usuario el cual desea registar."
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
							searchInput={
								<Suspense fallback={<InputFallback />}>
									<EmployeeSearch />
								</Suspense>
							}
							reset={mode === 'edit' ? discardChanges : undefined}
							url="/form/employee/add"
						>
							<Suspense fallback={<EmployeeFormSkeletonLayout />}>
								<EmployeeInputs
									canEdit={canEdit}
									canEditImmutableFields={canEditImmutableFields}
									formData={formData}
									helpers={helpers}
									errors={errors}
									required={required}
									disabled={disabled}
									isLoading={isLoading}
									mode={mode}
									handleChange={handleChange}
									handleAddPhones={handleAddPhones}
									handleClearFirstPhone={handleClearFirstPhone}
									handlePhoneChange={handlePhoneChange}
									handleRemovePhones={handleRemovePhones}
								/>
							</Suspense>
						</FormLayout>
					</ErrorBoundary>
			</TabsContent>
			{/* Contenido de la pestaña "Dispositivos asignados" */}
			<TabsContent value="asignDevice" className="space-y-4">
				<DetailsBoxWrapper className="h-full">
					<ErrorBoundary
						fallbackMessage="La vista de dispositivos asigandos no esta disponible"
					fallbackVariant="default"
					>
						<Suspense fallback={<AsignDevicesSkeleton />}>
							<AsignDevices data={employeeData} />
						</Suspense>
					</ErrorBoundary>
				</DetailsBoxWrapper>
			</TabsContent>
			{/* Contenido de la pestaña "Generador de firma" */}
			<TabsContent value="signatureGenerator" className="space-y-4">
				<ErrorBoundary
					fallbackMessage="El generador de firmas no esta disponible."
					fallbackVariant="default"
				>
					<Suspense fallback={<SignatureGeneratorSkeleton />}>
						<SignatureGenerator employeeData={employeeData} />
					</Suspense>
				</ErrorBoundary>
			</TabsContent>
			{/* Contenido de la pestaña "Historial" */}
			<TabsContent value="history" className="space-y-4">
				<DetailsBoxWrapper className="h-full">
					<ErrorBoundary
						fallbackMessage="El historial no está disponible."
					fallbackVariant="default"
					>
						<Suspense fallback={<HistoryTimelineSkeleton />}>
							<EmployeeHistoryTimeline
								history={employeeData?.history}
								currentDevices={employeeData?.devices}
							/>
						</Suspense>
					</ErrorBoundary>
				</DetailsBoxWrapper>
			</TabsContent>
		</Tabs>
	)
}
