<template>
    <Modal ref="modal" backdrop="static" :keyboard="false" @hidden="handleHidden">
        <template #header>
            <div>
                <div class="text-uppercase text-muted fs-7 fw-semibold mb-1">
                    Account activation
                </div>
                <h5 class="modal-title mb-0">
                    {{ title }}
                </h5>
            </div>
        </template>
        <Alert ref="alert" class="alert-danger show">
            {{ message }}
        </Alert>
        <div class="p-4">
            <div class="d-flex align-items-start gap-3 mb-4">
                <span class="item item-rounded-lg bg-body-light text-primary flex-none">
                    <i class="fas fa-ticket-alt"></i>
                </span>
                <div>
                    <div class="fw-semibold">
                        Redeem a coupon
                    </div>
                    <p class="text-muted mb-0">
                        {{ subtitle }}
                    </p>
                </div>
            </div>

            <Form ref="form" @submit="onSubmit">
                <InputField id="coupon-code" v-model="form_data.code" name="code" rules="required" label="Coupon code" />
            </Form>

            <div v-if="amount" class="alert alert-light border d-flex justify-content-between align-items-center gap-3 mb-0 mt-3" role="status">
                <span class="text-muted">Activation fee</span>
                <strong>{{ amount }}</strong>
            </div>
        </div>

        <template #footer>
            <button type="button" class="btn btn-sm btn-primary" @click="form.submit()">
                <i class="fas fa-check me-1"></i>
                {{ applyText }}
            </button>
        </template>
    </Modal>
</template>

<script lang="ts">
import { Component, Prop, Ref, toNative, Vue, Watch } from "vue-facing-decorator"
import useAxios from '../composables/useAxios.js'
import { useError } from '../composables/useError.js'
import useRoute from '../composables/useRoute.js'
import { useToast } from '../composables/useToast.js'
import Alert from './Alert.vue'
import Form from "./Form.vue"
import InputField from "./InputField.vue"
import Modal from "./Modal.vue"

@Component({
    components: {
        Form,
        InputField,
        Modal,
        Alert,
    },
})
class CouponDialog extends Vue {

    @Ref("alert")
    readonly alert!: InstanceType<typeof Alert>

    @Ref("modal")
    readonly modal!: InstanceType<typeof Modal>

    @Ref("form")
    readonly form!: InstanceType<typeof Form>

    @Prop({ type: String, default: "Use Coupon Code" })
    readonly title!: string

    @Prop({ type: String, default: "Enter your coupon code to apply it to this activation." })
    readonly subtitle!: string

    @Prop({ type: String })
    readonly amount?: string

    @Prop({ type: String, default: "Apply Coupon" })
    readonly applyText!: string

    @Prop({ type: Function, required: true })
    readonly onApply!: (code: string) => void

    @Prop({ type: Function, required: true })
    readonly onCancel!: () => void

    message = ''

    form_data = {
        code: '',
    }
    loading = false
    settled = false

    @Watch('message')
    onMessageChanged(newValue: string) {
        if (newValue) {
            this.alert.show()
        } else {
            this.alert.hide()
        }
    }

    mounted() {
        this.modal.onShowModal()
    }

    onSubmit() {
        this.loading = true
        useAxios()
            .patch(useRoute('coupon.ajax.redeem'), { code: this.form_data.code.trim().toUpperCase() })
            .then(() => {
                this.settled = true

                this.onApply(this.form_data.code.trim().toUpperCase())
                useToast().success("Coupon applied successfully.")
                this.modal?.onHideModal()
            })
            .catch((e) => useError(e, this))
            .finally(() => this.loading = false)
        //this.settled = true
        //this.onApply(this.code.trim().toUpperCase())
        //this.modal?.onHideModal()
    }

    handleHidden() {
        if (this.settled) {
            return
        }

        this.settled = true
        this.onCancel()
    }
}

export default toNative(CouponDialog)
</script>
