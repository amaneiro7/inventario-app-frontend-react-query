import { useQuery } from '@tanstack/react-query'
import { fetching } from '@/shared/api/api'

export interface ShipmentDashboardDto {
	totals: {
		totalShipments: number
		pendingShipments: number
		inTransitShipments: number
		deliveredShipments: number
		cancelledShipments: number
		totalDevicesShipped: number
	}
	shipmentsByStatus: Array<{ key: string; count: number }>
	shipmentsByReason: Array<{ key: string; count: number }>
	topDestinations: Array<{ siteId: string; siteName: string; count: number }>
	monthlyShipments: Array<{ month: string; count: number }>
	inTransitList: Array<{
		id: string
		shipmentCode: string
		status: string
		reason: string
		shipmentDate: string
		destinationSiteName: string
		trackingNumber: string | null
	}>
}

async function fetchShipmentDashboard(): Promise<ShipmentDashboardDto> {
	return await fetching<ShipmentDashboardDto>({
		method: 'GET',
		url: 'shipments/dashboard'
	})
}

export function useShipmentDashboard(enabled = true) {
	return useQuery({
		queryKey: ['shipments-dashboard'],
		queryFn: fetchShipmentDashboard,
		enabled
	})
}
