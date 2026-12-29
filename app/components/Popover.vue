<template>
	<div ref="container" class="d-none">
		<slot />
	</div>
</template>
<script lang="ts">
import { Popover as BSPopover } from 'bootstrap'
import { Component, Prop, Ref, toNative, Vue } from 'vue-facing-decorator'

@Component({})
class Popover extends Vue {
	popover!: BSPopover

	@Ref('container')
	readonly container!: HTMLElement

	@Prop({ type: Object, default: () => ({}) })
	readonly options!: Partial<BSPopover.Options>

	@Prop({ type: String })
	readonly trigger!: string

	get defaults(): Partial<BSPopover.Options> {
		return {
			content: this.container.innerHTML,
			html: true,
			trigger: 'focus',
		}
	}

	mounted() {
		this.popover = new BSPopover(this.trigger, {
			...this.defaults,
			...this.options,
		})
	}

	updated() {
		this.popover?.update()
	}

	beforeUnmount() {
		this.popover?.dispose()
	}
}

export default toNative(Popover)
</script>
<style></style>
