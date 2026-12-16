import { queryClient } from '@/shared/lib/queryClient'
import { DeviceGetter } from '@/entities/devices/devices/application/DeviceGetter'
import { type DeviceDto } from '@/entities/devices/devices/domain/dto/Device.dto'
import { DeviceGetService } from '@/entities/devices/devices/infra/service/deviceGet.service'
import { EmployeeGetter } from '@/entities/employee/employee/application/EmployeeGetter'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { EmployeeGetService } from '@/entities/employee/employee/infra/service/employeeGet.service'

const employeeGetter = new EmployeeGetter(new EmployeeGetService())
const deviceGetter = new DeviceGetter(new DeviceGetService())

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
