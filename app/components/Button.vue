<template>
    <button v-if="can" class="btn" :disabled="loading || done" type="submit" :data-action="action">
        <span v-if="loading && !done" data-test="loader" class="spinner-grow spinner-grow-sm mr-2" role="status" aria-hidden="true" />
        {{ done ? label.done : loading ? label.loading : label.normal }}
    </button>
</template>

<script lang="ts">
import type Model from '@/models/Model'
import { type ButtonLabel } from '@/utils/Button'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'

@Component({})
class Button extends Vue {
    @Prop({ type: Boolean, default: false })
    readonly loading!: boolean

    @Prop({ type: Boolean, default: false })
    readonly done!: boolean

    @Prop({ type: [Object, String], required: false })
    readonly action!: string | ButtonLabel

    @Prop({ type: String, required: false })
    readonly ability!: string

    @Prop({ type: [String, Object], required: false })
    readonly model!: string | Model

    @Prop({ type: String, required: false })
    readonly href?: string



    get can() {
        if (this.ability && this.model) {
            return this.$auth.gate.allow(this.ability, this.model)
        }

        return true
    }

    get label(): ButtonLabel {
        if (typeof this.action === 'object') {
            return this.action as ButtonLabel
        } else {
            if (this.action === "create") {
                return {
                    normal: 'Create Data',
                    loading: 'Creating...Data',
                    done: 'Created Data',
                }
            } else if (this.action === "update") {
                return {
                    normal: 'Update Data',
                    loading: 'Updating...Data',
                    done: 'Updated Data',
                }
            } else {
                return {
                    normal: 'Submit',
                    loading: 'Submitting...',
                    done: 'Submitted',
                }
            }
        }
    }

}

export default toNative(Button)
</script>
