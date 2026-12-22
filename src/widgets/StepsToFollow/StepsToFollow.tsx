import { memo } from 'react'
import { DetailsBoxWrapper } from '@/shared/ui/DetailsWrapper/DetailsBoxWrapper'
import { DetailsWrapper } from '@/shared/ui/DetailsWrapper/DetailsWrapper'
import Typography from '@/shared/ui/Typography'

export const StepsToFollow = memo(({ children }: React.PropsWithChildren) => {
	return (
		<DetailsWrapper borderColor="orange">
			<DetailsBoxWrapper>
				<Typography variant="p" weight="bold" className="text-foreground">
					Pasos a Seguir:
				</Typography>
				<div className="flex flex-col gap-3">{children}</div>
			</DetailsBoxWrapper>
		</DetailsWrapper>
	)
})
