import { use, useState } from 'react'
import { Printer, RotateCcw } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { EmployeeCombobox } from '@/entities/employee/employee/infra/ui/EmployeeComboBox'
import { printHtmlDocument } from '@/features/delivery-act/lib/printHtmlDocument'
import {
	buildInstallationControlHtml,
	createEmptyInstallationControlData,
	type InstallationControlData,
	mapEmployeeToInstallationControlData
} from '@/features/delivery-act/model/buildInstallationControlHtml'
import { InstallationControlFields } from '@/features/delivery-act/ui/InstallationControlFields'
import { Alert, AlertDescription } from '@/shared/ui/Alert'
import Button from '@/shared/ui/Button'
import { fetchEmployeeById } from '../lib/fetchSupportEntities'

export function InstallationControlTab() {
	const authContext = use(AuthContext)
	const technician = authContext?.auth?.user?.employee
	const analystName = technician
		? [technician.name, technician.lastName].filter(Boolean).join(' ')
		: ''

	const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
	const [isFetchingEmployee, setIsFetchingEmployee] = useState(false)
	const [fetchError, setFetchError] = useState('')
	const [formData, setFormData] = useState<InstallationControlData>(() =>
		createEmptyInstallationControlData(analystName)
	)

	const handleSelectEmployee = async (_name: string, value: string | number) => {
		const id = String(value ?? '').trim()
		setSelectedEmployeeId(id)
		setFetchError('')
		if (!id) return

		setIsFetchingEmployee(true)
		try {
			const employee = await fetchEmployeeById(id)
			setFormData(
				mapEmployeeToInstallationControlData({
					employee,
					deliveredBy: analystName
				})
			)
		} catch {
			setFetchError('No se pudo cargar la información completa del empleado seleccionado.')
		} finally {
			setIsFetchingEmployee(false)
		}
	}

	const handleReset = () => {
		setSelectedEmployeeId('')
		setFetchError('')
		setFormData(createEmptyInstallationControlData(analystName))
	}

	const handlePrint = () => {
		printHtmlDocument(buildInstallationControlHtml(formData))
	}

	return (
		<div className="border-border bg-card text-card-foreground space-y-5 rounded-xl border p-5 shadow-xs">
			<section className="border-border bg-surface-subtle rounded-lg border p-4">
				<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto]">
					<div>
						<p className="text-muted-foreground mb-2 text-xs">
							Opcional: busca un usuario para autocompletar sus datos, ubicación y
							equipos asignados, o llena los campos manualmente.
						</p>
						<EmployeeCombobox
							name="installationEmployeeId"
							label="Autocompletar desde usuario"
							value={selectedEmployeeId}
							isLoading={isFetchingEmployee}
							handleChange={handleSelectEmployee}
						/>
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
							icon={<RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />}
						/>
						<Button
							type="button"
							text="Imprimir / Guardar PDF"
							color="primary"
							size="content"
							buttonSize="medium"
							onClick={handlePrint}
							icon={<Printer className="h-4 w-4" aria-hidden="true" />}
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
