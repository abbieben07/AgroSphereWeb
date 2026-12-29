<template>
    <div class="d-inline-flex align-items-center">
        <Can ability="update" :model>
            <Link data-test="update" :href="model.url.update" class="btn btn-info ms-2" v-bind="$attrs">
            <i class="fa fa-pencil"></i>
            </Link>
        </Can>
        <ActivitiesButton :model="model" />
    </div>
</template>

<script lang="ts">
import type Model from '@/models/Model'
import { Component, Prop, Vue, toNative } from 'vue-facing-decorator'
import Can from '../Can.vue'
import ActivitiesButton from './ActivitiesButton.vue'
import Link from '../Link.vue'


@Component({
    components: {
        Can,
        ActivitiesButton,
        Link
    },
    inheritAttrs: false,
})
class UpdateButton extends Vue {
    @Prop({ type: Object, required: true })
    readonly model!: Model
}
export default toNative(UpdateButton)
</script>
