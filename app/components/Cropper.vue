<template>
    <ImageCropper v-if="cropper" :class="state" :options :image="value" :ratio @cancel="toggleCropper" @crop="value = $event" />
    <div v-else class="row" :class="state">
        <div class="col-8 offset-2">
            <div class="d-flex flex-column justify-content-center align-items-center">
                <img :src="value" alt="Company Logo" class="logo mb-2" :class="state" />
                <button class="btn btn-alt-secondary" @click="toggleCropper">Update Image</button>
            </div>
        </div>
    </div>

</template>
<script lang="ts">
import { object } from '@amcharts/amcharts5'
import { Component, Model, Prop, toNative, Vue } from 'vue-facing-decorator'
import ImageCropper from './ImageCropper.vue'


@Component({
    components: {
        ImageCropper
    },
    emits: ['update:modelValue']
})
class Cropper extends Vue {

    @Prop({ type: String, default: '' })
    readonly state!: string

    @Model({ type: String, required: true })
    value!: string

    @Prop({ type: Number, required: false })
    readonly url!: number

    @Prop({ type: object, required: false })
    readonly options!: {}

    @Prop({ type: [String, Number], required: false })
    readonly ratio!: string | number

    cropper = false

    toggleCropper() {
        this.cropper = !this.cropper
    }
}

export default toNative(Cropper)
</script>
<style lang="scss" scoped>
.logo {
    max-width: 200px;
    max-height: 200px;
    border-radius: 8px;
    object-fit: contain;
    border: 1px solid #ddd;
    padding: 0px;
    margin: 0px;
}
</style>
