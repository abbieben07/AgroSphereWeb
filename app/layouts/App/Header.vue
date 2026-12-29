<template>
    <!-- Header -->
    <header id="page-header">
        <!-- Header Content -->
        <div class="content-header">
            <!-- Left Section -->
            <div class="d-flex align-items-center">
                <!-- Toggle Sidebar -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout()-->
                <button type="button" class="btn btn-sm btn-alt-secondary me-2 d-lg-none" data-toggle="layout" data-action="sidebar_toggle">
                    <i class="fa fa-fw fa-bars"></i>
                </button>
                <!-- END Toggle Sidebar -->

                <!-- Toggle Mini Sidebar -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout()-->
                <button type="button" class="btn btn-sm btn-secondary bg-dark text-light me-2 d-none d-lg-inline-block" data-toggle="layout" data-action="sidebar_mini_toggle">
                    <i class="fa fa-fw fa-bars"></i>
                </button>
                <!-- END Toggle Mini Sidebar -->

                <!-- Open Search Section (visible on smaller screens) -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout() -->
                <button type="button" class="btn btn-sm btn-alt-secondary d-md-none" data-toggle="layout" data-action="header_search_on">
                    <i class="fa fa-fw fa-search"></i>
                </button>
                <!-- END Open Search Section -->

                <!-- Search Form (visible on larger screens) -->
                <!-- <form class="d-none d-md-inline-block" @submit.prevent="onSearch">
                    <div class="input-group input-group">
                        <input v-model="search" type="search" class="form-control form-control-sm form-control-alt" placeholder="Search.." />
                        <span class="input-group-text border-0">
                            <i class="fa fa-fw fa-search"></i>
                        </span>
                    </div>
                </form> -->
                <!-- END Search Form -->
            </div>
            <!-- END Left Section -->

            <!-- Right Section -->
            <div class="d-flex align-items-center">
                <!-- Open Search Section (visible on smaller screens) -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout() -->
                <!-- <button type="button" class="btn btn-sm btn-alt-secondary d-md-none" data-toggle="layout" data-action="header_search_on">
					<i class="fa fa-fw fa-search"></i>
				</button> -->
                <!-- END Open Search Section -->

                <!-- Search Form (visible on larger screens) -->
                <!-- <form class="d-none d-md-inline-block" action="bd_search.html" method="POST">
					<div class="input-group input-group-sm">
						<input type="text" class="form-control form-control-alt" placeholder="Search.." id="page-header-search-input2" name="page-header-search-input2" />
						<span class="input-group-text bg-body border-0">
							<i class="fa fa-fw fa-search"></i>
						</span>
					</div>
				</form> -->
                <!-- END Search Form -->

                <!-- User Dropdown -->
                <div class="dropdown d-inline-block ms-2">
                    <button type="button" class="btn btn-sm btn-alt-secondary d-flex align-items-center" id="page-header-user-dropdown" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <img class="avatar avatar-xs" :src="avatar" alt="Header Avatar" />
                        <span class="d-none d-sm-inline-block ms-2">{{ user.firstname }}</span>
                        <i class="fa fa-fw fa-angle-down d-none d-sm-inline-block opacity-50 ms-1"></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-md dropdown-menu-end p-0 border-0" aria-labelledby="page-header-user-dropdown">
                        <div class="p-3 text-center bg-body-light border-bottom rounded-top d-flex flex-column align-items-center">
                            <img class="avatar" :src="avatar" alt="" />
                            <span class="mt-2 mb-0 fw-medium">{{ user.fullname }}</span>
                            <span class="mb-0 text-muted fs-sm fw-medium text-uppercase">{{ user.role }}</span>
                            <span class="fs-sm fw-medium text-truncate">{{ user.group?.title }}</span>
                            <span v-if="user.role === 'user'" class="fs-sm fw-medium text-muted">{{ $render.figure(user.company?.balance) }} Credits</span>
                        </div>
                        <div class="p-2">
                            <!-- <a class="dropdown-item d-flex align-items-center justify-content-between" href="be_pages_generic_inbox.html">
								<span class="fs-sm fw-medium">Inbox</span>
								<span class="badge rounded-pill bg-primary ms-2">3</span>
							</a> -->
                            <Link class="dropdown-item d-flex align-items-center justify-content-between" :href="route('profile.page.single')">
                            <span class="fs-sm fw-medium">Profile</span>
                            </Link>
                            <Link class="dropdown-item d-flex align-items-center justify-content-between" href="javascript:void(0)">
                            <span class="fs-sm fw-medium">Settings</span>
                            </Link>
                        </div>
                        <div role="separator" class="dropdown-divider m-0"></div>
                        <div class="p-2">
                            <Link class="dropdown-item d-flex align-items-center justify-content-between" :href="route('auth.logout')">
                            <span class="fs-sm fw-medium">Log Out</span>
                            </Link>
                        </div>
                    </div>
                </div>
                <!-- END User Dropdown -->

                <div class="dropdown d-inline-block ms-2">
                    <button type="button" class="btn btn-sm btn-alt-secondary position-relative" id="page-header-notifications-dropdown" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="true">
                        <i class="fa fa-fw fa-bell"></i>
                        <span v-if="unreadCount > 0" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.625rem; padding: 0.25em 0.4em;">
                            {{ unreadCount > 9 ? '9+' : unreadCount }}
                        </span>
                    </button>
                    <div class="dropdown-menu dropdown-menu-lg dropdown-menu-end p-0 border-0 fs-sm" aria-labelledby="page-header-notifications-dropdown"
                        style="position: absolute; inset: 0px 0px auto auto; margin: 0px; transform: translate3d(0px, 33px, 0px)" data-popper-placement="bottom-end">
                        <div class="p-2 bg-body-light border-bottom text-center rounded-top">
                            <h5 class="dropdown-header text-uppercase">Notifications</h5>
                        </div>

                        <!-- Loading State -->
                        <div v-if="loading" class="p-4 text-center">
                            <i class="fa fa-fw fa-circle-notch fa-spin"></i>
                            <p class="mb-0 mt-2 text-muted">Loading notifications...</p>
                        </div>

                        <!-- Empty State -->
                        <div v-else-if="notifications.length === 0" class="p-4 text-center">
                            <i class="fa fa-fw fa-bell-slash text-muted" style="font-size: 2rem;"></i>
                            <p class="mb-0 mt-2 text-muted">No unread notifications</p>
                        </div>

                        <!-- Notifications List -->
                        <ul v-else class="nav-items mb-0">
                            <li v-for="notification in notifications" :key="notification.id">
                                <a class="text-dark d-flex py-2" href="javascript:void(0)" @click="markAsRead(notification)" style="cursor: pointer;">
                                    <div class="flex-shrink-0 me-2 ms-3">
                                        <i :class="getNotificationIcon(notification)"></i>
                                    </div>
                                    <div class="flex-grow-1 pe-2">
                                        <div class="fw-semibold">{{ getNotificationTitle(notification) }}</div>
                                        <div v-if="getNotificationMessage(notification)" class="text-muted small">{{ getNotificationMessage(notification) }}</div>
                                        <span class="fw-medium text-muted">{{ formatTime(notification.created_at) }}</span>
                                    </div>
                                </a>
                            </li>
                        </ul>

                        <div class="p-2 border-top text-center">
                            <Link class="d-inline-block fw-medium" :href="route('profile.page.notifications')">
                            <i class="fa fa-fw fa-arrow-down me-1 opacity-50"></i> See All..
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
            <!-- END Right Section -->
        </div>
        <!-- END Header Content -->

        <!-- Header Search -->
        <!-- Layout API, functionality initialized in Template._uiApiLayout() -->
        <!-- <div id="page-header-search" class="overlay-header bg-body-extra-light">
            <div class="content-header">
                <form class="w-100" @submit.prevent="onSearch">
                    <div class="input-group">
                        <button type="button" class="btn btn-alt-danger" data-toggle="layout" data-action="header_search_off">
                            <i class="fa fa-fw fa-times-circle"></i>
                        </button>
                        <input v-model="search" type="search" class="form-control form-control-sm" placeholder="Search or hit ESC.." />
                    </div>
                </form>
            </div>
        </div>-->
        <!-- END Header Search -->

        <!-- Header Loader -->
        <!-- Please check out the Loaders page under Components category to see examples of showing/hiding it -->
        <div id="page-header-loader" class="overlay-header bg-body-extra-light">
            <div class="content-header">
                <div class="w-100 text-center">
                    <i class="fa fa-fw fa-circle-notch fa-spin"></i>
                </div>
            </div>
        </div>
        <!-- END Header Loader -->
    </header>
    <!-- END Header -->
</template>

<script lang="ts">
import { router } from '@inertiajs/vue3'
import type Notification from '@/models/Notification'
import User from '@/models/User'
import Link from '@/vue/components/Link.vue'
import qs from 'qs'
import { Component, Vue, toNative } from 'vue-facing-decorator'

@Component({
    components: {
        Link,
    },
})
class Header extends Vue {
    search = ''
    notifications: Notification[] = []
    loading = false
    unreadCount = 0

    created() {
        this.search = this.query?.search?.toString() || ''
        this.fetchNotifications()
    }

    fetchNotifications() {
        this.loading = true

        this.$http
            .get(this.route('ajax.notifications'), {
                params: {
                    per_page: 6,
                    filter: 'unread',
                },
            })
            .then(({ data }) => {
                this.notifications = data.notifications || []
                this.unreadCount = data.pagination?.total || 0
            })
            .catch((error) => {
                console.error('Failed to fetch notifications:', error)
            })
            .finally(() => {
                this.loading = false
            })
    }

    markAsRead(notification: Notification) {
        this.$http
            .post(this.route('ajax.notifications.read', { id: notification.id }))
            .then(() => {
                // Remove notification from the list
                this.notifications = this.notifications.filter((n) => n.id !== notification.id)

                // Decrement unread count
                if (this.unreadCount > 0) {
                    this.unreadCount--
                }

                // Navigate to URL if present
                if (notification.data?.url) {
                    router.visit(notification.data.url)
                }
            })
            .catch((error) => {
                console.error('Failed to mark notification as read:', error)
            })
    }

    formatTime(createdAt: string): string {
        const now = new Date()
        const created = new Date(createdAt)
        const diffInMinutes = Math.floor((now.getTime() - created.getTime()) / (1000 * 60))

        if (diffInMinutes < 1) {
            return 'Just now'
        }
        if (diffInMinutes < 60) {
            return `${diffInMinutes} min ago`
        }

        const diffInHours = Math.floor(diffInMinutes / 60)
        if (diffInHours < 24) {
            return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`
        }

        const diffInDays = Math.floor(diffInHours / 24)
        if (diffInDays < 7) {
            return `${diffInDays} day${diffInDays > 1 ? 's' : ''} ago`
        }

        const diffInWeeks = Math.floor(diffInDays / 7)
        return `${diffInWeeks} week${diffInWeeks > 1 ? 's' : ''} ago`
    }

    getNotificationIcon(notification: Notification): string {
        // Return icon class based on notification type or data
        const type = notification.type || ''

        if (type.includes('Approval') || type.includes('Success')) {
            return 'fa fa-fw fa-check-circle text-success'
        }
        if (type.includes('Rejection') || type.includes('Error') || type.includes('Failed')) {
            return 'fa fa-fw fa-times-circle text-danger'
        }
        if (type.includes('Warning') || type.includes('Alert')) {
            return 'fa fa-fw fa-exclamation-circle text-warning'
        }
        if (type.includes('New') || type.includes('Created')) {
            return 'fa fa-fw fa-plus-circle text-primary'
        }

        return 'fa fa-fw fa-bell text-info'
    }

    getNotificationTitle(notification: Notification): string {
        return notification.data?.title || 'Notification'
    }

    getNotificationMessage(notification: Notification): string {
        return notification.data?.message || ''
    }

    get query() {
        return qs.parse(location.search, { ignoreQueryPrefix: true })
    }

    onSearch() {
        router.visit(this.route('search.page', { search: this.search }))
    }

    get user() {
        return this.$auth.user as User
    }

    get initials() {
        return this.user?.fullname
            ?.split(' ')
            ?.map((word) => word[0].toUpperCase())
            ?.join('')
            ?.slice(0, 2) // max 2 chars
    }

    get avatar() {
        return this.user?.avatar?.url
    }

    mounted() {
        // useEchoModel('App.Models.User', this.user?.id).channel().notification((notification: Notification) => {
        //     this.notifications.unshift(notification)
        //     this.unreadCount++
        // })
    }
}
export default toNative(Header)
</script>
