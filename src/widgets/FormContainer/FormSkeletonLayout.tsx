import { cn } from '@/shared/lib/utils'

export const FormSkeletonLayout = ({
	children,
	border
}: React.PropsWithChildren<{ border?: boolean }>) => (
	<>
		{/* Search Input */}
		<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-sm">
			<div className="flex flex-row items-center gap-2">
				<div className="h-5 w-80 animate-pulse rounded bg-gray-200" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-gray-200" />
			</div>
			<div className="mb-6 flex flex-row items-center gap-2">
				<div className="h-6 w-20 animate-pulse rounded bg-gray-200"></div>
				<div className="h-10 w-96 animate-pulse rounded rounded-e-full bg-gray-200"></div>
			</div>
		</div>
		{/* Inputs */}
		<div
			aria-label="DetailsBoxWrapper"
			className="border-border/70 bg-card flex w-full flex-col items-center gap-3 rounded-2xl border p-4 shadow-sm"
		>
			<div
				aria-label="form"
				className={cn(
					'bg-card flex w-full justify-center',
					border && 'border-border flex flex-col gap-4 rounded-lg border p-8 pt-4'
				)}
			>
				<div className="relative grid min-h-64 w-full gap-5">
					{/* Inputs */}
					{children ? children : <Default />}
					{/* Buttons */}
					<div className="mt-8 flex flex-col justify-end gap-5 justify-self-end md:w-1/3 md:flex-row">
						<div className="h-11 w-32 animate-pulse rounded bg-gray-200" />
						<div className="h-11 w-32 animate-pulse rounded bg-gray-200" />
						<div className="h-11 w-32 animate-pulse rounded bg-gray-200" />
					</div>
				</div>
			</div>
		</div>
		{/* Steps */}
		<div className="border-border/70 bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-sm">
			<div className="h-5 w-32 animate-pulse rounded bg-gray-200" />
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-gray-200" />
				<div className="h-5 w-2/5 animate-pulse rounded bg-gray-200" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-gray-200" />
			</div>
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-gray-200" />
				<div className="h-5 w-4/12 animate-pulse rounded bg-gray-200" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-gray-200" />
			</div>
			<div className="flex flex-row items-center gap-2">
				<div className="h-6 w-6 animate-pulse rounded-full bg-gray-200" />
				<div className="h-5 w-2/5 animate-pulse rounded bg-gray-200" />
				<div className="h-6 w-36 animate-pulse rounded-full bg-gray-200" />
			</div>
		</div>
	</>
)

function Default() {
	return (
		<div className="flex w-full flex-col gap-4">
			<div className="grid w-full grid-cols-2 gap-5">
				{/* Info */}
				<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
					<div className="h-6 w-1/2 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
				</div>
				{/* Clasify */}
				<div className="border-border flex flex-col gap-4 rounded-lg border p-8 pt-4">
					<div className="h-6 w-1/2 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
					<div className="mb-5 h-10 animate-pulse rounded bg-gray-200" />
				</div>
			</div>
		</div>
	)
}
