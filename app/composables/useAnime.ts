import { animate } from 'animejs'

export function useAnime() {
	const shake = (target) => animate(target, shakeOptions)
	const free = (target, options) => animate(target, options)

	return { shake, free }
}

const shakeOptions = {
	translateX: [
		{ value: -10, duration: 50 },
		{ value: 10, duration: 50 },
		{ value: -8, duration: 50 },
		{ value: 8, duration: 50 },
		{ value: -4, duration: 50 },
		{ value: 4, duration: 50 },
		{ value: 0, duration: 50 },
	],
	easing: 'easeInOutQuad',
}
