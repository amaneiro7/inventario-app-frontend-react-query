type Props = React.DetailedHTMLProps<
	React.ButtonHTMLAttributes<HTMLButtonElement>,
	HTMLButtonElement
>
export function ButtonClear({ onClick, ...props }: Props) {
	return (
		<button
			className="flex aspect-square w-6 cursor-pointer items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-200 hover:text-red-600 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-rose-400"
			tabIndex={-1}
			type="button"
			aria-label="Limpiar"
			title="Limpiar"
			onClick={onClick}
			{...props}
		>
			<svg
				className="aspect-square w-4 text-center"
				fill="currentColor"
				focusable="false"
				aria-hidden="true"
				viewBox="0 0 24 24"
				data-testid="CloseIcon"
			>
				<path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"></path>
			</svg>
		</button>
	)
}
