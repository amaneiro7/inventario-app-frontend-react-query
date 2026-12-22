import { lazy, Suspense } from 'react'
import { DynamicBreadcrumb } from '@/shared/ui/DynamicBreadcrumb'
import { ErrorBoundary } from '@/shared/ui/ErrorBoundary/ErrorBoundary'
import { PageTitle } from '@/shared/ui/PageTitle'
import { Seo } from '@/shared/ui/Seo'
import { AppSettingsSkeleton } from '@/widgets/AppSettingsForm/ui/AppSettingsSkeleton'

const AppSettingsForm = lazy(() =>
	import('@/widgets/AppSettingsForm/ui/AppSettingsForm').then(m => ({
		default: m.AppSettingsForm
	}))
)

export default function Settings() {
	return (
		<>
			<Seo
				title="Configuración | Gestión del Sistema"
				description="Ajusta las configuraciones generales del sistema, personaliza las preferencias de la interfaz y gestiona las opciones de la cuenta."
			/>
			<DynamicBreadcrumb segments={['Configuración']} />
			<PageTitle title="Configuración del Sistema" />
			<ErrorBoundary
				fallbackMessage="No se pudo cargar el formulario."
					fallbackVariant="default"
			>
				<Suspense fallback={<AppSettingsSkeleton />}>
					<AppSettingsForm />
				</Suspense>
			</ErrorBoundary>
		</>
	)
}
