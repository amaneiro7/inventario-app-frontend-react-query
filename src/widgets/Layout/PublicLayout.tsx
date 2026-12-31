import { memo } from 'react'
import { Footer } from './Footer'
import { PublicHeader } from './PublicHeader'

export const PublicLayout = memo(
	({
		title,
		subtitle,
		backTo,
		backLabel,
		children
	}: React.PropsWithChildren<{
		title: string
		subtitle: string
		backTo?: string
		backLabel?: string
	}>) => {
		return (
			<>
				<a
					href="#main-content"
					className="bg-azul focus:ring-ring sr-only fixed top-3 left-3 z-50 rounded-md px-3 py-2 text-xs font-semibold text-white shadow-md focus:not-sr-only focus:ring-2 focus:outline-none"
				>
					Saltar al contenido principal
				</a>
				<PublicHeader
					title={title}
					subtitle={subtitle}
					backTo={backTo}
					backLabel={backLabel}
				/>
				<main id="main-content" className="formLogin">
					<div className="mx-auto max-w-7xl px-4 pt-6 pb-12 sm:px-6 lg:px-8">
						{children}
					</div>
				</main>
				<Footer />
			</>
		)
	}
)

PublicLayout.displayName = 'PublicLayout'
