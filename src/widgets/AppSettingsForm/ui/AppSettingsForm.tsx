import { lazy, memo, Suspense } from 'react'
import { useUpdateAppSettings } from '@/entities/appSettings/infra/hook/useUpdateAppSettings'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/shared/ui/Tabs'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { groupConfigs } from '../model/groupConfig'
import { SettingsGroupCard } from './SettingsGroupCard'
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

export const AppSettingsForm = memo(() => {
	const {
		handleChange,
		handleSubmit,
		isLoading,
		isSubmitting,
		hasChanges,
		saveDialogRef,
		formId,
		resetForm,
		getGroupSettings,
		handleClose,
		handleOpen
	} = useUpdateAppSettings()

	return (
		<div className="bg-background min-h-screen">
			<div className="container mx-auto px-4 py-8">
				<Tabs defaultValue="security" className="space-y-6">
					<TabsList className="grid h-auto w-full grid-cols-2 gap-1 sm:grid-cols-4">
						<TabsTrigger value="security" className="gap-2">
							<Icon name="shield" className="h-4 w-4" />
							Seguridad
						</TabsTrigger>
						<TabsTrigger value="security_compliance" className="gap-2">
							<Icon name="shieldAlert" className="h-4 w-4" />
							Cumplimiento
						</TabsTrigger>
						<TabsTrigger value="location_monitoring" className="gap-2">
							<Icon name="mapPin" className="h-4 w-4" />
							Ubicaciones
						</TabsTrigger>
						<TabsTrigger value="device_monitoring" className="gap-2">
							<Icon name="smartphone" className="h-4 w-4" />
							Dispositivos
						</TabsTrigger>
					</TabsList>

					{Object.entries(groupConfigs).map(([groupKey, config]) => (
						<TabsContent key={groupKey} value={groupKey}>
							<SettingsGroupCard
								formId={formId}
								handleSubmit={handleSubmit}
								groupKey={groupKey}
								title={config.title}
								description={config.description}
								iconName={config.iconName}
								settings={getGroupSettings(groupKey)}
								handleChange={handleChange}
							/>
						</TabsContent>
					))}
				</Tabs>

				<div className="mt-8 flex justify-end gap-3">
					<Button
						type="button"
						buttonSize="medium"
						color="green"
						size="content"
						text={isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
						disabled={isSubmitting || isLoading || !hasChanges}
						onClick={handleOpen}
						icon={<Icon name="save" className="h-4 w-4" />}
					/>
					<Button
						type="button"
						buttonSize="medium"
						color="red"
						size="content"
						onClick={resetForm}
						text="Descartar Cambios"
					/>
				</div>
			</div>
			<ErrorBoundary
				fallbackMessage="No se pudo abrir el diálogo de confirmación."
			>
				<Suspense fallback={null}>
					<Dialog ref={saveDialogRef}>
						<ConfirmationModal
							title="Confirmar Guardado"
							formId={formId}
							description={
								<>
									¿Estás seguro de que deseas guardar los cambios realizados en la{' '}
									{<strong>configuración del sistema</strong>}?
								</>
							}
							onCancel={handleClose}
						/>
					</Dialog>
				</Suspense>
			</ErrorBoundary>
		</div>
	)
})
AppSettingsForm.displayName = 'AppSettingsForm'
