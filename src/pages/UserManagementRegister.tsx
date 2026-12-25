import { lazy, Suspense } from 'react'
import { useCreateUserForm } from '@/features/user-register-management/model/useCreateUserForm'
import { Card } from '@/shared/ui/Card'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { UserRegisterHeader } from '@/features/user-register-management/ui/UserRegisterHeader'
import { UserRegisterForm } from '@/features/user-register-management/ui/UserRegisterForm'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
const Dialog = lazy(() =>
	import('@/shared/ui/Modal/Modal').then(m => ({
		default: m.Dialog
	}))
)
const ConfirmationModal = lazy(() =>
	import('@/shared/ui/Modal/ConfirmationModal').then(m => ({
		default: m.ConfirmationModal
	}))
)

export default function UserManagementRegister() {
	const {
		formData,
		isPromoting,
		isSaving,
		formId,
		createDialogRef,
		handleChange,
		handleSubmit,
		closeCreateConfirmation,
		openCreateConfirmation
	} = useCreateUserForm()
	return (
		<div>
			<DetailsBoxWrapper position="center">
				<Card className="w-full max-w-2xl">
					<UserRegisterHeader />
					<UserRegisterForm
						formData={formData}
						isPromoting={isPromoting}
						handleSubmit={handleSubmit}
						handleChange={handleChange}
						formId={formId}
						isSaving={isSaving}
						openCreateConfirmation={openCreateConfirmation}
					/>
				</Card>
			</DetailsBoxWrapper>
			<ErrorBoundary
				fallbackMessage="No se pudo abrir el diálogo de confirmación."
			>
				<Suspense fallback={null}>
					<Dialog ref={createDialogRef}>
						<ConfirmationModal
							title={isPromoting ? 'Confirmar Promoción a Staff' : 'Confirmar Creación'}
							formId={formId}
							description={
								isPromoting
									? '¿Estás seguro de que deseas promover esta cuenta Portal a Staff con el rol seleccionado?'
									: '¿Estás seguro de que deseas crear este nuevo usuario con el empleado y rol seleccionados?'
							}
							onCancel={closeCreateConfirmation}
						/>
					</Dialog>
				</Suspense>
			</ErrorBoundary>
		</div>
	)
}
