<template>
	<div class="phone">
		<input ref="phone" type="tel" :value="content" class="tel h-100 form-control" :class="state" :aria-label="label || 'Phone number'" v-bind="$attrs" @change="onPhoneChanged" />
		<slot name="error" />
	</div>
</template>

<script lang="ts">
import 'intl-tel-input/dist/css/intlTelInput.min.css'
import intlTelInput, { type AllOptions, type Iti } from 'intl-tel-input/intlTelInputWithUtils'
import { Component, Model, Prop, Ref, Vue, toNative } from 'vue-facing-decorator'

@Component({
	inheritAttrs: false,
	emits: ['update:modelValue'],
})
class Phone extends Vue {
	declare $attrs: {
		id?: string
	}

	phone!: Iti

	@Ref('phone')
	readonly input!: HTMLInputElement

	@Prop({ type: Object, default: () => ({}) })
	readonly options!: Partial<AllOptions>

	@Prop({ type: Object, default: () => [] })
	readonly errors!: []

	@Prop({ type: String, default: '' })
	readonly state!: string

	@Prop({ type: String, default: '' })
	readonly label!: string

	get defaults(): Partial<AllOptions> {
		return {
			initialCountry: 'ng',

			separateDialCode: true,
		}
	}

	content = ''

	@Model({ type: String })
	value!: string

	onPhoneChanged(event) {
		this.value = this.phone.getNumber()
		this.content = event.target.value
	}

	mounted() {
		this.phone = intlTelInput(this.input, { ...this.defaults, ...this.options })

		this.input.addEventListener('countrychange', (e) => this.onPhoneChanged(e))

		this.input.closest('.iti')?.classList.add('bootstrap-tel')

		this.phone.setNumber(this.value || '')
	}

	updated() {
		if (this.phone.getNumber() === this.value) return
		this.phone.setNumber(this.value || '')
	}

	unmounted() {
		this.phone.destroy()
	}
}

export default toNative(Phone)
</script>

<style lang="scss">
@import '@/scss/variables';
$flagsImagePath: 'intl-tel-input/dist/img/';

.bootstrap-tel {
	height: 58px !important;
}

.iti {
	width: 100%;
}

.iti__arrow {
	border: none;
}

.iti__country-selector {
	z-index: 10 !important;
}

html.dark {
	.iti {
		--iti-border-color: var(--bs-primary-dark);
		--iti-dropdown-bg: var(--bs-primary-darker);
		--iti-icon-color: #aaaaaa;
		--iti-hover-color: var(--bs-white);
		color: var(--bs-white);

		& li:hover {
			color: var(--bs-dark);
		}
	}
}
</style>
