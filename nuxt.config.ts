// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	css: ['@/scss/app.scss'],
	vue: {
		compilerOptions: {
			isCustomElement: (tag) => tag === 'file-pond',
		},
	},
	compatibilityDate: 'latest',
	app: {
		head: {
			title: 'AgroSphere', // default fallback title
			htmlAttrs: {
				lang: 'en',
			},
			charset: 'utf-8',
			viewport: 'width=device-width, initial-scale=1',
			link: [
				{ rel: 'icon', type: 'image/png', href: '/favicon.png' },
				{ rel: 'preconnect', href: 'https://fonts.googleapis.com' },
				{ rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
				{ rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap' },
			],
		},
	},
	hooks: {
		'pages:extend'(pages) {
			const email = pages.find((page) => page.path === '/verification/email')
			if (email) email.alias = ['/verify-email']
			const phone = pages.find((page) => page.path === '/verification/phone')
			if (phone) phone.alias = ['/verify-phone']
			const recovery = pages.find((page) => page.path === '/recover')
			if (recovery) recovery.alias = ['/forgot-password', '/password/reset']
		},
	},
	runtimeConfig: {
		public: {
			api_url: process.env.NUXT_PUBLIC_API_URL,
			app_url: process.env.NUXT_PUBLIC_APP_URL,
		},
	},
	devServer: {
		host: '127.0.0.1',
		port: 3001,
	},
	devtools: {
		enabled: true,
	},
	experimental: {
		decorators: true,
		inlineErrorRendering: true,

	},
	vite: {
		server: {
			allowedHosts: ['web.agro.local'],
		},
		optimizeDeps: {
			entries: ['app/app.vue', 'app/pages/**/*.vue'],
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
			enabledReleaseStages: ['development', 'production'],
			environment: process.env.NUXT_APP_ENV
		},
	},

	socialShare: {
		baseUrl: process.env.NUXT_APP_URL,
	},

	modules: ['@nuxt/image', '@vee-validate/nuxt', 'nuxt-bugsnag', '@nuxt/content', '@nuxt/hints', '@stefanobartoletti/nuxt-social-share', '@pinia/nuxt'],
})
