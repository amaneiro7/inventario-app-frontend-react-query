import { forwardRef } from 'react'
import { cn } from '@/shared/lib/utils'
import { LinkAsButton } from '../Button/LinkAsButton'
import { ExternalLink, Pencil } from 'lucide-react'
import { CloseIcon } from '../icon/CloseIcon'

export const DetailModalHeader = forwardRef<
	HTMLDivElement,
	React.HTMLAttributes<HTMLDivElement> & {
		onClose: () => void
		url?: string
		detailUrl?: string
		extraActions?: React.ReactNode
	}
>(({ className, children, url, detailUrl, extraActions, onClose, ...props }, ref) => {
	return (
		<header
			ref={ref}
			className={cn('mb-4 flex flex-wrap items-start justify-between gap-2', className)}
			{...props}
		>
			{children}
			<div className="flex flex-wrap items-center gap-2">
				{extraActions}
				{detailUrl && (
					<LinkAsButton
						buttonSize="medium"
						color="blanco"
						text="Ficha"
						icon={<ExternalLink className="h-4 w-4" />}
						to={detailUrl}
						onClick={onClose}
					/>
				)}
				{url && (
					<LinkAsButton
						buttonSize="medium"
						color="blue"
						text="Editar"
						icon={<Pencil className="h-4 w-4" />}
						to={url}
					/>
				)}
				<button
					onClick={onClose}
					title="Cerrar"
					className="hover:bg-muted block cursor-pointer self-start rounded-full p-1 transition-colors"
				>
					<CloseIcon className="h-6 w-6" />
				</button>
			</div>
		</header>
	)
})

DetailModalHeader.displayName = 'DetailModalHeader'
