import match from 'autosuggest-highlight/match'
import parse from 'autosuggest-highlight/parse'
import Typography from '@/shared/ui/Typography'
import { Badge } from '@/shared/ui/Badge'
import { type LoginUserDto } from '@/entities/user/domain/dto/LoginUser.dto'
import {
	USER_TYPE_BADGE_VARIANT,
	USER_TYPE_LABELS
} from '@/entities/user/domain/value-objects/UserType'

export function UserRenderOption<O>({ option, inputValue }: { option: O; inputValue?: string }) {
	const opt = option as unknown as LoginUserDto
	const matches = match(opt?.employee?.userName, inputValue ?? '', {
		insideWords: true
	})
	const parts = parse(opt?.employee?.userName, matches).map((part, index) => ({
		...part,
		id: index
	}))
	const fullName = `${opt?.employee?.name ? opt?.employee?.name : ''} ${opt?.employee?.lastName ? opt?.employee?.lastName : ''}`
	const fullNameMatch = match(fullName, inputValue ?? '', {
		insideWords: true
	})
	const fullNameParts = parse(fullName, fullNameMatch).map((part, index) => ({
		...part,
		id: index
	}))
	return (
		<div>
			<div className="flex flex-wrap items-center justify-between gap-1.5">
				<Typography variant="p">
					{parts.map(part => (
						<Typography
							key={part.id}
							variant="span"
							option="tiny"
							transform="uppercase"
							weight={part.highlight ? 'bold' : 'light'}
						>
							{part.text}
						</Typography>
					))}
				</Typography>
				{opt?.userType && (
					<Badge variant={USER_TYPE_BADGE_VARIANT[opt.userType] ?? 'neutral'} size="sm">
						{USER_TYPE_LABELS[opt.userType] ?? opt.userType}
					</Badge>
				)}
			</div>
			<Typography variant="p" color={'gris'}>
				{fullNameParts.map(part => (
					<Typography
						key={part.id}
						variant="span"
						weight={part.highlight ? 'extrabold' : 'light'}
					>
						{part.text}
					</Typography>
				))}
			</Typography>
		</div>
	)
}
