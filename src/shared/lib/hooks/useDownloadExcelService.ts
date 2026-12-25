import { useCallback, useState } from 'react'
import { useAuthStore } from '@/features/auth/model/useAuthStore'
// Device
import { DeviceDownload } from '@/entities/devices/devices/application/DeviceDownload'
import { DeviceHttpRepository } from '@/entities/devices/devices/infra/service/DeviceHttpRepository'
// Modelos
import { ModelDownload } from '@/entities/model/models/application/ModelDownload'
import { ModelDownloadService } from '@/entities/model/models/infra/service/modelDownload.service'
// Usuario
import { EmployeeDownload } from '@/entities/employee/employee/application/EmployeeDownload'
import { EmployeeHttpRepository } from '@/entities/employee/employee/infra/service/EmployeeHttpRepository'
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
					await new EmployeeDownload(new EmployeeHttpRepository(), events).run({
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
					await new DeviceDownload(new DeviceHttpRepository(), events).run({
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
