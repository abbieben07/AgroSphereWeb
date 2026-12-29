//import { viteStaticCopy } from 'vite-plugin-static-copy'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	compatibilityDate: '2026-07-28',
	app: {
		head: {
			title: 'Lagos GHG Registry', // default fallback title
			htmlAttrs: {
				lang: 'en',
			},
			charset: 'utf-16',
			viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
			link: [
				{ rel: 'icon', type: 'image/png', href: '/favicon.png' },
				{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
				{ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
				{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap' },
			],
		},
	},
	runtimeConfig: {
		public: {
			accessKey: process.env.NUXT_PUBLIC_ACCESS_KEY,
		},
	},
	devtools: {
		enabled: true,
	},
	experimental: {
		decorators: true,
	},
	vite: {
		// plugins: [
		// 	viteStaticCopy({
		// 		targets: [
		// 			{
		// 				src: 'node_modules/intl-tel-input/build/js/utils.js',
		// 				dest: 'vendor/phone',
		// 			},
		// 		],
		// 	}),
		// ],
		optimizeDeps: {
			include: ['lodash', 'pdfjs-dist/build/pdf.worker.min.mjs'],
		},
		css: {
			preprocessorOptions: {
				scss: {
					// Suppress deprecated warnings
					quietDeps: true,
					silenceDeprecations: ['legacy-js-api', 'import', 'global-builtin', 'color-4-api', 'color-functions'],
				},
			},
		},
	},
	nitro: {
		externals: {
			external: ['better-sqlite3'],
		},
		preset: 'bun',
	},
	ssr: false,
	alias: {
		'@/*': './app/*',
		'~/*': './app/*',
	},
	// typescript: {
	// 	typeCheck: true,
	// },
	router: {
		options: {
			scrollBehaviorType: 'smooth',
		},
	},
	bugsnag: {
		config: {
			apiKey: process.env.NUXT_BUGSNAG_API_KEY ?? '',
			enabledReleaseStages: ['production'],
		},
	},

	socialShare: {
		baseUrl: process.env.NUXT_APP_URL
	},

	modules: ['@nuxt/image', '@vee-validate/nuxt', 'nuxt-bugsnag', '@nuxt/content', '@nuxt/hints', '@stefanobartoletti/nuxt-social-share'],
})
