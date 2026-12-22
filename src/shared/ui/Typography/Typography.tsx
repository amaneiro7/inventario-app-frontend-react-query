import React, { type ElementType, createElement, forwardRef } from 'react'
import cn from 'classnames'
import { twMerge } from 'tailwind-merge'
import {
	type AlignType,
	type ColorType,
	type TransformType,
	type VariantType,
	type BackgroundType,
	type WeightType
} from './types'
import { typography } from './styles'

type Props = VariantType & {
	align?: AlignType
	id?: string
	as?: ElementType
	children: React.ReactNode
	className?: string
	color?: ColorType
	background?: BackgroundType
	transform?: TransformType
	weight?: WeightType
}

const COLOR_CLASSES: Record<ColorType, string> = {
	azul: 'text-azul dark:text-azul-300',
	black: 'text-black dark:text-slate-100',
	'gray-600': 'text-gray-600 dark:text-slate-400',
	verde: 'text-verde dark:text-emerald-400',
	rojo: 'text-rojo dark:text-rose-400',
	naranja: 'text-naranja dark:text-naranja-400',
	amarillo: 'text-amarillo dark:text-amarillo-400',
	gris: 'text-gris',
	white: 'text-white',
	foreground: 'text-foreground'
}

const Typography = forwardRef<HTMLElement, Props>(
	(
		{
			align,
			as,
			className,
			children,
			color,
			background,
			option,
			transform,
			variant = 'p',
			weight,
			...rest
		},
		ref
	) => {
		const variantStyle = option
			? typography[variant]?.options?.[option]
			: typography[variant].classes

		const classes = twMerge(
			cn(color ? COLOR_CLASSES[color] : undefined, {
				[variantStyle]: variant,
				[`bg-${background}`]: background,
				[`${transform}`]: transform,
				[`text-${align}`]: align,
				[`font-${weight}`]: weight
			}),
			className
		)

		return createElement(
			as || variant,
			{
				...rest,
				ref,
				className: classes
			},
			children
		)
	}
)

export default Typography
