import { cn } from '@/shared/lib/utils'

export const useSearchClasses = ({ isDisabled }: { isDisabled: boolean }) => {
	const linkClasses = cn('absolute inset-0', {
		'cursor-not-allowed': isDisabled,
		'cursor-pointer': !isDisabled
	})

	const iconClasses = cn('aspect-square h-5 w-5 stroke-white stroke-[2.5px]')

	const spanClasses = cn(
		'relative -left-1 grid h-9 shrink-0 place-content-center self-start rounded-e-full px-3.5',
		{
			'bg-azul hover:bg-azul-900 transition-colors': !isDisabled,
			'bg-azul/50': isDisabled
		}
	)

	return {
		linkClasses,
		iconClasses,
		spanClasses
	}
}
