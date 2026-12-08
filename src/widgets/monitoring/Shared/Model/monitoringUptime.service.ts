import { fetching } from '@/shared/api/api'
import { deviceUrl } from '@/entities/devices/devices/domain/entity/baseUrl'
import { locationUrl } from '@/entities/locations/locations/domain/entity/baseUrl'
import type {
	UptimeSummaryDto,
	UptimeTargetKind
} from '@/entities/shared/domain/dto/MonitoringUptime.dto'
interface GetMonitoringUptimeParams {
	kind: UptimeTargetKind
	targetId: string
	from?: string
	to?: string
}
export async function getMonitoringUptime({
	kind,
	targetId,
	from,
	to
}: GetMonitoringUptimeParams): Promise<UptimeSummaryDto> {
	const baseUrl = kind === 'device' ? deviceUrl : locationUrl
	const params: Record<string, string> = {}
	if (from) params.from = from
	if (to) params.to = to
	return await fetching<UptimeSummaryDto>({
		url: `${baseUrl}/${targetId}/uptime`,
		method: 'GET',
		params
	})
}
