export const SignatureGeneratorSkeleton = () => (
	<div className="grid gap-4 md:grid-cols-2">
		<div className="border-border bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-sm">
			<div className="h-7 w-1/3 animate-pulse rounded bg-gray-200"></div>
			<div className="h-6 w-1/3 animate-pulse rounded bg-gray-200"></div>
			<div className="m-0 grid grid-cols-2 gap-x-2">
				<div className="h-10 animate-pulse rounded bg-gray-200"></div>
				<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			</div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-6 w-1/3 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
			<div className="h-10 animate-pulse rounded bg-gray-200"></div>
		</div>
		<div className="grid grid-rows-2 space-y-6">
			<div className="border-border bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-sm">
				<div className="h-7 w-1/3 animate-pulse rounded bg-gray-200"></div>
				<div className="border-border mx-0 min-h-48 w-lg animate-pulse rounded-full border bg-gray-200 p-6 px-12 py-4 shadow"></div>
			</div>
			<div className="border-border bg-card flex w-full flex-col gap-3 rounded-2xl border p-4 shadow-sm">
				<div className="h-7 w-1/3 animate-pulse rounded bg-gray-200"></div>
				<div className="h-10 animate-pulse rounded bg-gray-200"></div>
				<div className="h-32 animate-pulse rounded bg-gray-100"></div>
			</div>
		</div>
	</div>
)
