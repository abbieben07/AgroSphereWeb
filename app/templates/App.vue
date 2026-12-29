<template>

    <Head :title="title" />
    <div v-bind="$attrs" id="page-container" class="sidebar-o sidebar-dark enable-page-overlay side-scroll page-header-fixed page-header-dark main-content-narrow side-trans-enabled remember-theme">
        <SidebarLeft />
        <Header />
        <main id="main-container">
            <div v-if="banner" class="bg-body-light">
                <div class="content content-full">
                    <Row>
                        <Col class="col-12">
                        <h1 id="page-title" class="h3 fw-bold mb-0 pb-0 text-truncate">{{ title }}</h1>
                        </Col>
                        <Col class="col-12">
                        <div class="d-flex justify-content-between">
                            <span class="text-muted text-uppercase">{{ app_name }}</span>
                            <nav class="flex-grow-1 d-flex justify-content-end" aria-label="breadcrumb">
                                <Breadcrumbs :breadcrumbs="$page.props.breadcrumbs" />
                            </nav>
                        </div>
                        </Col>
                    </Row>
                </div>
            </div>
            <Alert class="alert-danger">
                {{ flash.message }}
            </Alert>
            <slot name="banner" />
            <slot name="top" />
            <Alert ref="alert" class="alert-dismissible fade" :class="`alert-${flash.type}`" :action="flash.action" :label="flash.label">
                {{ flash.message }}
            </Alert>
            <Security />
            <div class="content">
                <slot />
            </div>
        </main>
        <Footer />
    </div>
</template>

<script lang="ts">
import Theme from '@/theme/js/main/app'
import Alert from '@/vue/components/Alert.vue'
import Breadcrumbs from '@/vue/components/Breadcrumbs.vue'
import Col from '@/vue/components/Col.vue'
import Row from '@/vue/components/Row.vue'
import Footer from '@/vue/layouts/App/Footer.vue'
import Header from '@/vue/layouts/App/Header.vue'
import SidebarLeft from '@/vue/layouts/App/SidebarLeft.vue'
import Security from '@/widgets/profile/Security.vue'
import { Head, usePage } from '@inertiajs/vue3'
import $ from 'jquery'
import { Component, Prop, Ref, Setup, Vue, toNative } from 'vue-facing-decorator'

@Component({
    components: {
        SidebarLeft,
        Header,
        Footer,
        Head,
        Breadcrumbs,
        Alert,
        Security,
        Row,
        Col
    },
    inheritAttrs: false,
})
class App extends Vue {
    loading = true
    oneui!: Theme

    @Prop({ type: String, required: false })
    readonly title!: string

    @Prop({ type: Boolean, default: true })
    readonly banner!: boolean

    @Setup(() => usePage())
    readonly page!: ReturnType<typeof usePage>

    @Ref('alert')
    readonly alert!: InstanceType<typeof Alert>

    get flash() {
        return this.page.props.flash
    }

    idleRefreshTimeout = 1000 * 60 * 15
    lastUserActivity = Date.now()

    get app_name() {
        return import.meta.env.VITE_APP_NAME
    }

    updateLastActivity = (): void => {
        this.lastUserActivity = Date.now()
    }

    reloadIfIdle = (): void => {
        console.log('insideReloadIfIdle', this.lastUserActivity, this.idleRefreshTimeout, window.location.reload === undefined ? 'no reload' : 'reload available')
        if (Date.now() - this.lastUserActivity >= this.idleRefreshTimeout) {
            console.log('insideReloadIfIdle branch')
            window.location.reload()
        }
    }

    handleVisibilityChange = (): void => {
        if (!document.hidden) {
            this.reloadIfIdle()
        }
    }

    registerIdleHandlers(): void {
        const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const

        activityEvents.forEach((event) => {
            window.addEventListener(event, this.updateLastActivity, { passive: true })
        })

        window.addEventListener('focus', this.reloadIfIdle)
        document.addEventListener('visibilitychange', this.handleVisibilityChange)
    }

    unregisterIdleHandlers(): void {
        const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'] as const

        activityEvents.forEach((event) => {
            window.removeEventListener(event, this.updateLastActivity)
        })

        window.removeEventListener('focus', this.reloadIfIdle)
        document.removeEventListener('visibilitychange', this.handleVisibilityChange)
    }

    mounted() {
        this.oneui = new Theme({ darkMode: 'off' })
        this.loading = false

        $.ajaxSetup({
            headers: {
                'X-CSRF-TOKEN': $('meta[name="csrf-token"]').attr('content'),
                XDEBUG_SESSION: 'vsc',
            },
        })

        this.registerIdleHandlers()

        if (this.flash?.message) {
            this.alert.show()
        }
    }

    beforeUnmount() {
        this.unregisterIdleHandlers()
    }
}

export default toNative(App)
</script>

<style lang="scss">
#main-container>.content {
    width: 100% !important;
    padding-bottom: 1.875rem !important;
}
</style>
