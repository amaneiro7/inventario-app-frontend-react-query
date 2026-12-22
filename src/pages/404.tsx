import { Badge } from '@/shared/ui/Badge'
import { LinkAsButton } from '@/shared/ui/Button/LinkAsButton'
import { Seo } from '@/shared/ui/Seo'

export default function NotFound() {
	return (
		<>
			<Seo title="404 - Página no encontrada" description="La página que buscas no existe." />
			<main className="bg-background text-foreground row-span-3 grid min-h-dvh place-items-center px-6 py-24 sm:py-32 lg:px-8">
				<div className="max-w-lg text-center">
					<Badge variant="info-soft" size="lg">
						Error 404
					</Badge>
					<h1 className="text-foreground mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
						Página no encontrada
					</h1>
					<p className="text-muted-foreground mt-6 text-base leading-7">
						Lo sentimos, no pudimos encontrar la página que estás buscando.
					</p>
					<div className="mt-10 flex flex-wrap items-center justify-center gap-4">
						<LinkAsButton
							to="/"
							text="Volver al inicio"
							color="primary"
							size="content"
							buttonSize="large"
						/>
						<a
							href="mailto:support@example.com"
							className="text-foreground hover:text-azul dark:hover:text-azul-300 text-sm font-semibold transition-colors"
						>
							Contactar soporte <span aria-hidden="true">&rarr;</span>
						</a>
					</div>
				</div>
			</main>
		</>
	)
}
