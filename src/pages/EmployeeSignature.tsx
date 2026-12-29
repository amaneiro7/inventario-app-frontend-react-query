import { lazy, Suspense, useContext } from 'react'
import { Seo } from '@/shared/ui/Seo'
import { SignatureGeneratorSkeleton } from '@/widgets/SignatureGenerator/components/SignatureGeneratorSkeleton'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { EmployeeSignatureSearch } from '@/features/employee-signature-search/ui/EmployeeSignatureSearch'
import { useSignatureEmployeeSearch } from '@/features/employee-signature-search/model/useEmployeeSignatureSearch'
import { SignatureInstructions } from '@/widgets/SignatureGenerator/components/SignatureInstructions'
import { EmployeeSignatureErrorAlert } from '@/features/employee-signature-search/ui/EmployeeSignatureErrorAlert'
import { AuthContext } from '@/app/providers/AuthContext'
import { UserTypeEnum } from '@/entities/user/domain/value-objects/UserType'
import { useUserPermissions } from '@/features/auth/hook/useUserPermissions'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { Loading } from '@/shared/ui/Loading'
import { PageTitle } from '@/shared/ui/PageTitle'

const SignatureGenerator = lazy(() =>
	import('@/widgets/SignatureGenerator').then(m => ({ default: m.SignatureGenerator }))
)

const PrivateLayout = lazy(() =>
	import('@/widgets/Layout/PrivateLayout').then(m => ({ default: m.PrivateLayout }))
)
const PublicLayout = lazy(() =>
	import('@/widgets/Layout/PublicLayout').then(m => ({ default: m.PublicLayout }))
)

export default function EmployeeSignature() {
	const {
		auth: { isLogged, userType, user }
	} = useContext(AuthContext)
	const { data: permissionsData, isLoading: isLoadingPermissions } = useUserPermissions()

	const effectiveUserType = permissionsData?.userType ?? userType ?? user?.userType ?? null
	const isPortalUser = effectiveUserType === UserTypeEnum.PORTAL

	if (isLogged && !effectiveUserType && isLoadingPermissions) {
		return <Loading />
	}

	const shouldUsePrivateLayout = Boolean(
		isLogged &&
			!isPortalUser &&
			(!permissionsData || permissionsData.permissions.length > 0)
	)

	if (shouldUsePrivateLayout) {
		return (
			<PrivateLayout>
				<DynamicBreadcrumb segments={['Firma Corporativa']} />
				<PageTitle title="Plataforma de identidad visual para empleados." />
				<EmployeeSignatureContent />
			</PrivateLayout>
		)
	}
	return (
		<>
			{/* 1. Header público modular */}
			<PublicLayout
				title="Firma Corporativa"
				subtitle="Plataforma de identidad visual para empleados"
				backTo={isPortalUser ? '/portal' : '/login'}
				backLabel={isPortalUser ? 'Volver al Portal' : 'Volver al Login'}
			>
				<EmployeeSignatureContent />
			</PublicLayout>
		</>
	)
}

const EmployeeSignatureContent = () => {
	const { data, handleSearch, isLoading, handleChange, submitError, value } =
		useSignatureEmployeeSearch()
	return (
		<>
			<Seo
				title="Generador de Firma Corporativa | BNC"
				description="Genera y descarga tu firma oficial de correo corporativo."
			/>

			{/* Contenido principal */}

			{/* 2. Banner instructivo modular */}
			<SignatureInstructions />

			{/* 3. Bloque de búsqueda con feedback de error */}
			<div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<EmployeeSignatureSearch
					handleChange={handleChange}
					value={value}
					isLoading={isLoading}
					handleSearch={handleSearch}
				/>

				{submitError && <EmployeeSignatureErrorAlert message={submitError} />}
			</div>

			{/* 4. Widget generador */}
			<div className="border-border bg-card min-w-0 rounded-xl border p-3 shadow-sm sm:p-5 lg:p-6">
				<ErrorBoundary
					fallbackMessage="Error al cargar el generador de firmas."
				>
					<Suspense fallback={<SignatureGeneratorSkeleton />}>
						<SignatureGenerator signatureData={data} />
					</Suspense>
				</ErrorBoundary>
			</div>
		</>
	)
}
