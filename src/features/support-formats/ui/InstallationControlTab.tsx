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
			<section className="border-border rounded-lg border bg-slate-50/70 p-4 dark:bg-slate-900/60">
				<div className="grid grid-cols-1 items-end gap-4 md:grid-cols-[1fr_auto]">
					<div>
						<p className="mb-2 text-xs text-slate-600 dark:text-slate-400">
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
							<p className="mt-1 text-xs text-red-600 dark:text-red-400">
								{fetchError}
							</p>
						)}
					</div>
					<div className="mb-5.5 flex flex-wrap gap-2">
						<button
							type="button"
							onClick={handleReset}
							className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
						>
							<RotateCcw className="h-3.5 w-3.5" />
							Limpiar
						</button>
						<button
							type="button"
							onClick={handlePrint}
							className="border-azul bg-azul hover:bg-azul-900 inline-flex cursor-pointer items-center gap-2 rounded-md border px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors"
						>
							<Printer className="h-4 w-4" />
							Imprimir / Guardar PDF
						</button>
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
