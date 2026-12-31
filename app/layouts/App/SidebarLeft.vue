<template>
    <nav id="sidebar" aria-label="Main Navigation">
        <!-- Side Header -->
        <div class="content-header">
            <!-- Logo -->
            <a class="fw-semibold text-dual text-truncate">
                <span class="smini-visible">
                    <!-- <i class="fa fa-circle-notch text-primary"></i> -->
                    <img class="img-icon" src="#" alt="logo" />
                </span>
                <span class="smini-hide fs-5 tracking-wider pushback">
                    {{ app_name }}
                    <!-- <img class="img-banner" src="@/images/svg/banner/banner.white.svg" alt="banner" /> -->
                </span>
            </a>
            <!-- END Logo -->

            <!-- Extra -->
            <div class="d-flex align-items-center gap-1">
                <!-- Dark Mode -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout() -->
                <div class="dropdown">
                    <button type="button" class="btn btn-sm btn-alt-secondary" id="sidebar-dark-mode-dropdown" data-bs-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
                        <i class="fa fa-fw fa-moon" data-dark-mode-icon=""></i>
                    </button>
                    <div class="dropdown-menu dropdown-menu-end smini-hide border-0" aria-labelledby="sidebar-dark-mode-dropdown" style="">
                        <button type="button" class="dropdown-item d-flex align-items-center gap-2" data-toggle="layout" data-action="dark_mode_off" data-dark-mode="off">
                            <i class="far fa-sun fa-fw opacity-50"></i>
                            <span class="fs-sm fw-medium">Light</span>
                        </button>
                        <button type="button" class="dropdown-item d-flex align-items-center gap-2" data-toggle="layout" data-action="dark_mode_on" data-dark-mode="on">
                            <i class="far fa-moon fa-fw opacity-50"></i>
                            <span class="fs-sm fw-medium">Dark</span>
                        </button>
                        <button type="button" class="dropdown-item d-flex align-items-center gap-2 active" data-toggle="layout" data-action="dark_mode_system" data-dark-mode="system">
                            <i class="fa fa-desktop fa-fw opacity-50"></i>
                            <span class="fs-sm fw-medium">System</span>
                        </button>
                    </div>
                </div>
                <!-- END Dark Mode -->

                <!-- Close Sidebar, Visible only on mobile screens -->
                <!-- Layout API, functionality initialized in Template._uiApiLayout() -->
                <a class="d-lg-none btn btn-sm btn-alt-secondary ms-1" data-toggle="layout" data-action="sidebar_close" href="javascript:void(0)">
                    <i class="fa fa-fw fa-times"></i>
                </a>
                <!-- END Close Sidebar -->
            </div>
            <!-- END Extra -->
        </div>
        <!-- END Side Header -->

        <!-- Sidebar Scrolling -->
        <div class="js-sidebar-scroll">
            <!-- Side Navigation -->
            <div class="content-side">
                <MenuList :menu="menu" :admin="$auth?.user" />
            </div>
            <!-- END Side Navigation -->
        </div>
        <!-- END Sidebar Scrolling -->
    </nav>
</template>

<script lang="ts">
import MenuList from '@/components/Menu.vue'
import { hasRole, Role } from '@/models/Admin'
import type { MenuItem } from '@/utils/Menu'
import { Component, toNative, Vue } from 'vue-facing-decorator'

@Component({
    components: {
        MenuList,
    },
})
class SidebarLeft extends Vue {
    get app_name() {
        return import.meta.env.VITE_APP_NAME
    }

    menu: MenuItem[] = [
        {
            label: 'Dashboard',
            to: '/',
            icon: 'fas fa-gauge',
        },
        {
            label: 'Farms',
            to: '/farms',
            icon: 'fas fa-tractor',
            submenu: [
                {
                    label: 'Farms',
                    to: '/farms'
                },
                {
                    label: 'Create farm',
                    to: '/farm/create'
                }
            ]
        },

        // {
        //     label: 'Data Import & Export',
        //     name: 'data.page',
        //     icon: 'fas fa-database',
        //     role: Role.ADMIN,
        // },
        {
            label: 'Activities',
            name: 'activity.page.group',
            icon: 'fas fa-clipboard-list',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Transactions',
            name: 'transaction.page.group',
            icon: 'fas fa-coins',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Certificates',
            name: 'certificate.page.group',
            icon: 'fas fa-certificate',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Certificates',
                    name: 'certificate.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Certificate',
                    name: 'certificate.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Coupons',
            name: 'coupon.page.group',
            icon: 'fas fa-ticket-alt',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Coupons',
                    name: 'coupon.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Coupon',
                    name: 'coupon.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Activity Data',
            name: '',
            heading: true,
            role: [Role.ADMIN, Role.MANAGER]
        },
        {
            label: 'Catalogs',
            name: 'catalog.page.group',
            icon: 'fas fa-folder-open',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Catalogs',
                    name: 'catalog.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Catalog',
                    name: 'catalog.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Boat',
            name: 'boat.page.group',
            icon: 'fas fa-sailboat',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Light Duty Cars and Trucks',
            name: 'car.page.group',
            icon: 'fas fa-car',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Motorcycles',
            name: 'motorcycle.page.group',
            icon: 'fas fa-motorcycle',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Heavy Duty Trucks',
            name: 'truck.page.group',
            icon: 'fas fa-truck',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Farm, Construction and Industrial Equipment',
            name: 'machinery.page.group',
            icon: 'fas fa-cogs',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Gas Flaring and Venting',
            name: 'flaring.page.group',
            icon: 'fas fa-fire',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Wastewater Treatment',
            name: 'water.page.group',
            icon: 'fas fa-droplet',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Industrial Wastewater',
            name: 'effluent.page.group',
            icon: 'fas fa-water',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Kiln',
            name: 'kiln.page.group',
            icon: 'fas fa-industry',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Boiler',
            name: 'boiler.page.group',
            icon: 'fas fa-fire',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Furnace',
            name: 'furnace.page.group',
            icon: 'fas fa-fire-alt',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Other Combustion Engines',
            name: 'combustor.page.group',
            icon: 'fas fa-oil-can',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Open Burning',
            name: 'burning.page.group',
            icon: 'fas fa-fire-flame-simple',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Cooking Equipment',
            name: 'cooking.page.group',
            icon: 'fas fa-utensils',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Electric Generator',
            name: 'generator.page.group',
            icon: 'fas fa-bolt',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Refinery',
            name: 'refinery.page.group',
            icon: 'fas fa-oil-well',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Electricity Grid',
            name: 'grid.page.group',
            icon: 'fas fa-plug',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Cement and Lime Production',
            name: 'cement.page.group',
            icon: 'fas fa-building',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Solid Waste',
            name: 'waste.page.group',
            icon: 'fas fa-trash-alt',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Agriculture',
            name: 'agriculture.page.group',
            icon: 'fas fa-cow',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'High GHG Gases',
            name: 'gas.page.group',
            icon: 'fas fa-wind',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Extinguisher',
            name: 'extinguisher.page.group',
            icon: 'fas fa-fire-extinguisher',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Audits',
            name: 'audit.page.group',
            icon: 'fas fa-file-contract',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Factors',
            name: 'factor.page.group',
            icon: 'fas fa-cube',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Factors',
                    name: 'factor.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Factor',
                    name: 'factor.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Emission Reduction',
            name: '',
            heading: true,
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Projects',
            name: 'project.page.group',
            icon: 'fas fa-diagram-project',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Projects',
                    name: 'project.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Project',
                    name: 'project.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Sites',
            icon: 'fas fa-map-marker-alt',
            name: 'site.page.group',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Partners',
            icon: 'fas fa-user-group',
            name: 'partner.page.group',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Methodologies',
            icon: 'fas fa-book',
            name: 'methodology.page.group',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Carbon Market',
            name: '',
            heading: true,
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Credits',
            name: 'credit.page.group',
            icon: 'fas fa-seedling',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Trades',
            name: 'trade.page.group',
            icon: 'fas fa-exchange-alt',
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Sales',
            name: 'sale.page.group',
            icon: 'fas fa-handshake',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Sales',
                    name: 'sale.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Sale',
                    name: 'sale.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Offers',
            name: 'offer.page.group',
            icon: 'fas fa-seedling',
            role: [Role.ADMIN, Role.MANAGER],
        },
        /*  {
             label: 'Finance',
             name: '',
             heading: true,
             role: [Role.ADMIN, Role.MANAGER],
         },
         {
             label: 'Bills',
             name: 'bill.page.group',
             icon: 'fas fa-receipt',
             role: [Role.ADMIN],
             submenu: [
                 {
                     label: 'Bills',
                     name: 'bill.page.group',
                     role: [Role.ADMIN],
                 },
                 {
                     label: 'Create Bill',
                     name: 'bill.page.create',
                     role: Role.ADMIN,
                 },
             ],
         }, */
        {
            label: 'Structure',
            name: '',
            heading: true,
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Companies',
            name: 'company.page.group',
            icon: 'fas fa-building',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Companies',
                    name: 'company.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Company',
                    name: 'company.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Facilities',
            name: 'facility.page.group',
            icon: 'fas fa-building',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Facilities',
                    name: 'facility.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Facility',
                    name: 'facility.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Auditors',
            name: 'auditor.page.group',
            icon: 'fas fa-briefcase',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Auditors',
                    name: 'auditor.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Auditor',
                    name: 'auditor.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Developers',
            name: 'developer.page.group',
            icon: 'fas fa-code-branch',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Developers',
                    name: 'developer.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Developer',
                    name: 'developer.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Brokers',
            name: 'broker.page.group',
            icon: 'fas fa-briefcase',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Brokers',
                    name: 'broker.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Broker',
                    name: 'broker.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Users',
            name: 'user.page.group',
            icon: 'fas fa-user',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Users',
                    name: 'user.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create User',
                    name: 'user.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Support',
            name: '',
            heading: true,
        },
        {
            label: 'Tickets',
            name: 'ticket.page.group',
            icon: 'fas fa-ticket-alt',
            submenu: [
                {
                    label: 'Tickets',
                    name: 'ticket.page.group',
                },
                {
                    label: 'Create Ticket',
                    name: 'ticket.page.create',
                },
            ],
        },
        {
            label: 'Configuration',
            name: '',
            heading: true,
            role: [Role.ADMIN, Role.MANAGER],
        },
        {
            label: 'Sectors',
            name: 'sector.page.group',
            icon: 'fas fa-layer-group',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Sectors',
                    name: 'sector.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Sector',
                    name: 'sector.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Sub-Sectors',
            name: 'segment.page.group',
            icon: 'fas fa-layer-group',
            role: [Role.ADMIN, Role.MANAGER],
            submenu: [
                {
                    label: 'Sub-Sectors',
                    name: 'segment.page.group',
                    role: [Role.ADMIN, Role.MANAGER],
                },
                {
                    label: 'Create Sub-Sector',
                    name: 'segment.page.create',
                    role: [Role.ADMIN, Role.MANAGER],
                },
            ],
        },
        {
            label: 'Profile',
            name: '',
            heading: true,
        },
        {
            label: 'Profile',
            to: '/profile',
            icon: 'far fa-user',
            submenu: [
                {
                    label: 'My Profile',
                    to: '/profile',
                },
                {
                    label: 'My Notifications',
                    name: 'profile.page.notifications',
                },
                {
                    label: 'Security',
                    submenu: [
                        {
                            label: 'Password Reset',
                            name: 'profile.page.password.reset',
                        },
                        {
                            label: 'Passkeys',
                            name: 'profile.page.security.passkey.group',
                        },
                        {
                            label: 'Two Factor Authentication',
                            name: 'profile.page.security.2fa.setup',
                        },
                    ],
                },
            ],
        },
        {
            label: 'Logout',
            name: 'logout',
            icon: 'fas fa-sign-out-alt',
            external: true,
        },
    ]

    created() {
        if (hasRole(this.$auth?.user, Role.ADMIN) && (import.meta.env.VITE_APP_ENV === 'local' || import.meta.env.VITE_APP_ENV === 'development')) {
            this.menu.push(
                {
                    label: 'Development Tools',
                    name: '',
                    heading: true,
                },
                {
                    label: 'Horizon',
                    name: 'horizon.index',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
                {
                    label: 'Telescope',
                    name: 'telescope',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
                {
                    label: 'Pulse',
                    name: 'pulse',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
                {
                    label: 'Tinker',
                    url: '/tinker',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
                {
                    label: 'Mailbook',
                    name: 'mailbook.dashboard',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
                {
                    label: 'Routes',
                    url: '/routes',
                    icon: 'fa-solid fa-screwdriver-wrench',
                    external: true,
                },
            )
        }
    }
}

export default toNative(SidebarLeft)
</script>

<style lang="scss">
.img-banner,
.img-icon {
    width: auto;
    height: 25px;
}
</style>
