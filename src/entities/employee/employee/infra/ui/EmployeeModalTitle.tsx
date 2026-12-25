import Typography from '@/shared/ui/Typography'
import { Icon } from '@/shared/ui/icon/Icon'
import { Tag } from '@/shared/ui/Tag'
import { Badge } from '@/shared/ui/Badge'
import {
	USER_STATUS_LABELS,
	USER_TYPE_BADGE_VARIANT,
	USER_TYPE_LABELS
} from '@/entities/user/domain/value-objects/UserType'
import { type EmployeeUserSummaryDto } from '../../domain/dto/Employee.dto'
import { EmployeeTypes } from '../../domain/value-object/EmployeeType'
import { employeeTypeTranslations } from './employeeTypeTranslations'
import { type Primitives } from '@/entities/shared/domain/value-objects/Primitives'
import { type EmployeeIsStillWorking } from '../../domain/value-object/EmployeeIsStillWorking'
import { type EmployeeUserName } from '../../domain/value-object/EmployeeUsername'
import { type BackgroundType } from '@/shared/ui/Typography/types'

interface EmployeeModalTitleProps {
	type: EmployeeTypes
	userName: Primitives<EmployeeUserName>
	isStillWorking: Primitives<EmployeeIsStillWorking>
	user?: EmployeeUserSummaryDto | null
}

export const EmployeeModalTitle = ({
	type,
	isStillWorking,
	userName,
	user
}: EmployeeModalTitleProps) => {
	const statusColor: BackgroundType = isStillWorking ? 'verde' : 'gris'
	const statusText = isStillWorking ? 'Activo' : 'Inactivo'
	const typeText = employeeTypeTranslations[type] ?? 'N/A'
	return (
		<div>
			<Typography variant="h3" className="flex items-center gap-2">
				{<Icon name="user" size={24} />}
				{userName}
			</Typography>
			<div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
				<Tag backgroundColor={statusColor} iconText={statusText} color="white" />

				<Typography variant="span" option="small" className="font-mono">
					Tipo: {typeText}
				</Typography>

				{user && (
					<Badge
						variant={USER_TYPE_BADGE_VARIANT[user.userType] ?? 'neutral'}
						size="sm"
					>
						{USER_TYPE_LABELS[user.userType] ?? user.userType} ·{' '}
						{USER_STATUS_LABELS[user.status] ?? user.status}
					</Badge>
				)}
			</div>
		</div>
	)
}
