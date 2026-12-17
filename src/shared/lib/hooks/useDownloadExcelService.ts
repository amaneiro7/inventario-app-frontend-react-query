import { useCallback, useState } from 'react'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
// Device
import { DeviceDownload } from '@/entities/devices/devices/application/DeviceDownload'
import { DeviceDownloadService } from '@/entities/devices/devices/infra/service/deviceDownload.service'
// Modelos
import { ModelDownload } from '@/entities/model/models/application/ModelDownload'
import { ModelDownloadService } from '@/entities/model/models/infra/service/modelDownload.service'
// Usuario
import { EmployeeDownload } from '@/entities/employee/employee/application/EmployeeDownload'
import { EmployeeDownloadService } from '@/entities/employee/employee/infra/service/employeeDownload.service'
// Evaluation Hardware
import { EvaluationHardwareDownload } from '@/entities/devices/deviceEvaluation/application/EvaluationHardwareDownload'
import { EvaluationHardwareDownloadService } from '@/entities/devices/deviceEvaluation/infra/service/evaluationHardwareDownload.service'
import { type Source } from '@/types/type'
import { type DeviceBaseFilters } from '@/entities/devices/devices/application/createDeviceQueryParams'

export function useDownloadExcelService() {
	const [isDownloading, setIsDownloading] = useState(false)
	const download = useCallback(
		async ({ query, source }: { query: DeviceBaseFilters; source: Source }) => {
			const { events } = useAuthStore.getState()
			setIsDownloading(true)
			try {
				if (source === 'model') {
					await new ModelDownload(new ModelDownloadService(), events).run({
						...query,
						source
					})
				} else if (source === 'employee') {
					await new EmployeeDownload(new EmployeeDownloadService(), events).run({
						...query,
						source
					})
				} else if (source === 'evaluationHardware') {
					await new EvaluationHardwareDownload(
						new EvaluationHardwareDownloadService(),
						events
					).run({
						...query,
						source
					})
				} else {
					await new DeviceDownload(new DeviceDownloadService(), events).run({
						...query,
						source
					})
				}
			} catch (error) {
				console.error(error)
			} finally {
				setIsDownloading(false)
			}
		},
		[]
	)

	return { isDownloading, download }
}
