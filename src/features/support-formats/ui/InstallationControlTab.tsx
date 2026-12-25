import { lazy, Suspense } from 'react'
import { InstallationControlFields } from '@/features/delivery-act/ui/InstallationControlFields'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { Icon } from '@/shared/ui/icon/Icon'
import { InputFallback } from '@/shared/ui/Loading/InputFallback'
import { useInstallationControlTab } from '../model/useInstallationControlTab'

const EmployeeCombobox = lazy(() =>
	import('@/entities/employee/employee/infra/ui/EmployeeComboBox').then(m => ({
		default: m.EmployeeCombobox
	}))
)

export function InstallationControlTab() {
	const {
		formData,
		setFormData,
		selectedEmployeeId,
		isFetchingEmployee,
		fetchError,
		handleSelectEmployee,
		handleReset,
		handlePrint
	} = useInstallationControlTab()

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border bg-surface-subtle rounded-lg border p-4">
				<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto]">
					<div>
						<p className="text-muted-foreground mb-2 text-xs">
							Opcional: busca un usuario para autocompletar sus datos, ubicación y
							equipos asignados, o llena los campos manualmente.
						</p>
						<Suspense fallback={<InputFallback />}>
							<EmployeeCombobox
								name="installationEmployeeId"
								label="Autocompletar desde usuario"
								value={selectedEmployeeId}
								isLoading={isFetchingEmployee}
								handleChange={handleSelectEmployee}
							/>

						</Suspense>
						{fetchError && (
							<Alert variant="destructive" className="mt-2 py-2">
								<AlertDescription className="text-xs">{fetchError}</AlertDescription>
							</Alert>
						)}
					</div>
					<div className="mb-5.5 flex flex-wrap gap-2">
						<Button
							type="button"
							text="Limpiar"
							color="outline"
							size="content"
							buttonSize="medium"
							onClick={handleReset}
							icon={<Icon name='rotateCcw' className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
						<Button
							type="button"
							text="Imprimir / Guardar PDF"
							color="primary"
							size="content"
							buttonSize="medium"
							onClick={handlePrint}
							icon={<Icon name='printer' className="h-4 w-4" aria-hidden="true" />}
						/>
					</div>
				</div>
			</section>

			<InstallationControlFields
				data={formData}
				onChange={setFormData}
				allowEditEquipmentRows={true}
			/>
		</div>
	)
}
