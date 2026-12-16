import { memo, use, useState } from 'react'
import { Printer } from 'lucide-react'
import { AuthContext } from '@/app/providers/AuthContext'
import { cn } from '@/shared/lib/utils'
import { type EmployeeDto } from '@/entities/employee/employee/domain/dto/Employee.dto'
import { type ShipmentDto } from '@/entities/shipment/domain/dto/Shipment.dto'
import { printHtmlDocument } from '../lib/printHtmlDocument'
import { buildShipmentDeliveryActHtml } from '../model/buildDeliveryActHtml'
import { InstallationControlModal } from './InstallationControlModal'

type PrintDeliveryActButtonProps =
	| {
			type: 'employee'
			employee: EmployeeDto
			className?: string
	  }
	| {
			type: 'shipment'
			shipment: ShipmentDto
			className?: string
	  }

export const PrintDeliveryActButton = memo((props: PrintDeliveryActButtonProps) => {
	const [isModalOpen, setIsModalOpen] = useState(false)
	const authContext = use(AuthContext)
	const technicianEmployee = authContext?.auth?.user?.employee
	const deliveredBy = technicianEmployee
		? [technicianEmployee.name, technicianEmployee.lastName].filter(Boolean).join(' ')
		: undefined

	const handleClick = () => {
		if (props.type === 'employee') {
			setIsModalOpen(true)
			return
		}

		const html = buildShipmentDeliveryActHtml({
			shipment: props.shipment
		})
		printHtmlDocument(html)
	}

	return (
		<>
			<button
				type="button"
				onClick={handleClick}
				className={cn(
					'border-azul bg-azul hover:bg-azul-900 inline-flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors',
					props.className
				)}
			>
				<Printer className="h-4 w-4 shrink-0" />
				<span>Generar Acta (PDF)</span>
			</button>
			{props.type === 'employee' && isModalOpen && (
				<InstallationControlModal
					employee={props.employee}
					deliveredBy={deliveredBy}
					onClose={() => setIsModalOpen(false)}
				/>
			)}
		</>
	)
})

PrintDeliveryActButton.displayName = 'PrintDeliveryActButton'
