import React, { memo } from 'react'
import { cn } from '@/shared/lib/utils'
import Typography from '../Typography'

interface InfoBoxTextProps {
	text: string | React.ReactNode
	desc?: string | React.ReactNode
	className?: string
}

export const InfoBoxText = memo(({ desc, text, className }: InfoBoxTextProps) => {
	const isDescString = typeof desc === 'string'
	if (!isDescString) {
		return (
			<div className="flex flex-row gap-2">
				{desc}
				{text}
			</div>
		)
	}
	return (
		<Typography
			variant="p"
			align="left"
			weight="normal"
			option="small"
			className={cn('text-muted-foreground text-pretty', className)}
		>
			<b className="text-foreground">{`${desc}: `}</b>
			{text}
		</Typography>
	)
})

InfoBoxText.displayName = 'InfoBoxText'
