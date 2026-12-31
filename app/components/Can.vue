<template>
    <slot v-if="can" />
</template>

<script lang="ts">
import type Model from '@/models/Model'
import { hasRole, Role } from '@/models/Admin'
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'

@Component({})
class Can extends Vue {
    @Prop({ type: String, required: false })
    readonly ability!: string

    @Prop({ type: [String, Object], required: false })
    readonly model!: string | Model

    @Prop({ type: [String, Array], required: false })
    readonly role!: Role | Role[]

    get can(): boolean {
        return this.$auth.gate.allow(this.ability, this.model) || hasRole(this.$auth.user, this.role)
    }
}
export default toNative(Can)
</script>
