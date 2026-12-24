import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const PrimaryFilterSkeleton = ({ inputQuantity = 6 }: { inputQuantity?: number }) => {
	return (
		<div className="@container w-full min-w-0">
			<div
				aria-label="Cargando filtros"
				className="@t-sm:grid-cols-2 @t-md:grid-cols-3 @t-lg:grid-cols-4 @t-1xl:grid-cols-5 relative grid w-full grid-cols-1 gap-4"
			>
				{Array.from({ length: inputQuantity }).map((_, index) => (
					<InputSkeleton key={index} />
				))}
			</div>
		</div>
	)
}
