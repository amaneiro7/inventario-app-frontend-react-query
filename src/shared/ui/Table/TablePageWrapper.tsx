import { memo } from 'react'

export const TablePageWrapper = memo(({ children }: React.PropsWithChildren) => {
	return <div className="@container flex w-full min-w-0 flex-col justify-center">{children}</div>
})
