<template>
	<ul class="nav-main" :class="styles">
		<li v-for="(itemA, i) in items" :key="i" :class="itemA.heading ? 'nav-main-heading' : 'nav-main-item'">
			<span v-if="itemA.heading">{{ itemA.label }}</span>
			<NuxtLink v-else class="nav-main-link" :class="{ 'nav-main-link-submenu': itemA.submenu }" :data-toggle="itemA.submenu ? 'submenu' : undefined"
				:to="getMenuLink(itemA)" :external="!!itemA.submenu || itemA.external" :aria-expanded="itemA.submenu ? 'false' : undefined">
				<i v-if="itemA.icon" class="nav-main-link-icon" :class="itemA.icon"></i>
				<span class="nav-main-link-name">{{ itemA.label }}</span>
			</NuxtLink>
			<ul v-if="itemA.submenu" class="nav-main-submenu">
				<li v-for="(itemB, j) in itemA.submenu" :key="j" class="nav-main-item">
					<NuxtLink class="nav-main-link" :class="{ 'nav-main-link-submenu': itemB.submenu }" :data-toggle="itemB.submenu ? 'submenu' : undefined"
						:to="getMenuLink(itemB)" :external="!!itemB.submenu || itemB.external" :aria-expanded="itemB.submenu ? 'false' : undefined">
						<i v-if="itemB.icon" class="nav-main-link-icon" :class="itemB.icon"></i>
						<span class="nav-main-link-name">{{ itemB.label }}</span>
					</NuxtLink>
					<ul v-if="itemB.submenu" class="nav-main-submenu">
						<li v-for="(itemC, k) in itemB.submenu" :key="k" class="nav-main-item">
							<NuxtLink class="nav-main-link" :to="getMenuLink(itemC)" :external="itemC.external">
								<i v-if="itemC.icon" class="nav-main-link-icon" :class="itemC.icon"></i>
								<span class="nav-main-link-name">{{ itemC.label }}</span>
							</NuxtLink>
						</li>
					</ul>
				</li>
			</ul>
		</li>
	</ul>
</template>

<script lang="ts">
import type Admin from '@/models/Admin'
import { hasRole } from '@/models/Admin'
import type { MenuItem } from '@/utils/Menu'
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'

@Component
class Menu extends Vue {
	@Prop({ type: Array, required: true })
	readonly menu!: MenuItem[]

	@Prop({ type: Boolean, default: false })
	readonly boxed!: boolean

	@Prop({ type: Object, default: null })
	readonly admin!: Admin | null

	get styles() {
		return this.boxed ? 'nav-main-dark nav-main-horizontal nav-main-hover' : ''
	}

	get items() {
		return this.visibleItems(this.menu)
	}

	visibleItems(menu: MenuItem[]): MenuItem[] {
		const items: MenuItem[] = []

		for (const item of menu) {
			if (item.role && !hasRole(this.admin, item.role)) continue

			if (item.submenu?.length) {
				const submenu = this.visibleItems(item.submenu)
				if (submenu.length) items.push({ ...item, submenu })
			} else if (item.heading || item.to || item.url || (item.name && this.$router.hasRoute(item.name))) {
				items.push({ ...item, submenu: undefined })
			}
		}

		return items
	}

	getMenuLink(item: MenuItem) {
		if (item.submenu) return '#'
		if (item.to) return item.to
		if (typeof item.url === 'function') return item.url()
		if (item.url) return item.url

		return { name: item.name, query: item.query }
	}
}

export default toNative(Menu)
</script>
