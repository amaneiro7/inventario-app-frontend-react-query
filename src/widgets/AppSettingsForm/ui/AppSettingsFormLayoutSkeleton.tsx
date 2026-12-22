import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const AppSettingsFormSkeletonLayout = () => (
	<div className="grid w-full gap-4 md:grid-cols-2">
		{Array.from({ length: 6 }).map((_, index) => (
			<InputSkeleton key={index} />
		))}
	</div>
)
