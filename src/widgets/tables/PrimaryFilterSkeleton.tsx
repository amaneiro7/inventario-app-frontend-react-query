import { InputSkeleton } from '@/shared/ui/skeletons/InputSkeleton'

export const PrimaryFilterSkeleton = ({ inputQuantity = 6 }: { inputQuantity?: number }) => {
	return (
		<div
			aria-label="Cargando filtros"
			className="relative grid w-full grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
		>
			{Array.from({ length: inputQuantity }).map((_, index) => (
				<InputSkeleton key={index} />
			))}
		</div>
	)
}
