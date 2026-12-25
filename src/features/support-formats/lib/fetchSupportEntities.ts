import { queryClient } from '@/shared/lib/queryClient'
import { DeviceGetter } from '@/entities/devices/devices/application/DeviceGetter'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { DeviceHttpRepository } from '@/entities/devices/devices/infra/service/DeviceHttpRepository'
import { EmployeeGetter } from '@/entities/employee/employee/application/EmployeeGetter'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { EmployeeHttpRepository } from '@/entities/employee/employee/infra/service/EmployeeHttpRepository'

const employeeGetter = new EmployeeGetter(new EmployeeHttpRepository())
const deviceGetter = new DeviceGetter(new DeviceHttpRepository())

/**
 * Obtiene los datos completos de un empleado bajo demanda usando la caché de React Query.
 */
export async function fetchEmployeeById(id: string): Promise<EmployeeDto> {
	return await queryClient.fetchQuery({
		queryKey: ['employee', id],
		queryFn: () => employeeGetter.execute({ id }),
		staleTime: 60_000
	})
}

/**
 * Obtiene los datos completos de un dispositivo bajo demanda usando la caché de React Query.
 */
export async function fetchDeviceById(id: string): Promise<DeviceDto> {
	return await queryClient.fetchQuery({
		queryKey: ['device', id],
		queryFn: () => deviceGetter.execute({ id }),
		staleTime: 60_000
	})
}
