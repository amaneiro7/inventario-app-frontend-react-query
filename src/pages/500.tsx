import { Badge } from '@/shared/ui/Badge'
import Button from '@/shared/ui/Button'
import { Seo } from '@/shared/ui/Seo'

interface ErrorPageProps {
	onReset: () => void
}

const ErrorPage: React.FC<ErrorPageProps> = ({ onReset }) => {
	const title = '¡Oops! Algo salió mal'
	const description =
		'Página de error. Lo sentimos, ha ocurrido un problema inesperado en la aplicación.'

	return (
		<main className="bg-background text-foreground row-span-3 grid min-h-dvh place-items-center px-6 py-24 sm:py-32 lg:px-8">
			<Seo title={title} description={description} />
			<div className="max-w-lg text-center">
				<Badge variant="danger-soft" size="lg">
					Error 500
				</Badge>
				<h1 className="text-foreground mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
					¡Algo salió mal!
				</h1>
				<p className="text-muted-foreground mt-6 text-base leading-7">
					Lo sentimos, ha ocurrido un problema inesperado en la aplicación.
				</p>
				<div className="mt-10 flex flex-wrap items-center justify-center gap-4">
					<Button
						type="button"
						onClick={onReset}
						text="Vuelva a intentar"
						color="red"
						size="content"
						buttonSize="large"
					/>
					<a
						href="/"
						className="border-border bg-card text-foreground hover:bg-accent focus-visible:ring-ring inline-flex min-h-11 items-center justify-center rounded-lg border px-4 py-2 text-base font-medium shadow-xs transition-colors focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none dark:focus-visible:ring-offset-slate-900"
					>
						Volver al inicio
					</a>
					<a
						href="mailto:support@example.com"
						className="text-foreground hover:text-azul dark:hover:text-azul-300 text-sm font-semibold transition-colors"
					>
						Contactar soporte <span aria-hidden="true">&rarr;</span>
					</a>
				</div>
			</div>
		</main>
	)
}

export default ErrorPage
