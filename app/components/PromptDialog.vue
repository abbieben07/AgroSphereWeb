<template>
    <Modal ref="modal" backdrop="static" :keyboard="false" @hidden="handleHidden">
        <template #header>
            <h5 class="modal-title">{{ title }}</h5>
        </template>

        <div class="p-4">
            <p>{{ message }}</p>

            <Alert ref="alert" class="alert-danger">{{ error_message }}</Alert>

            <div class="mt-3">
                <Form ref="form" @submit="handleSubmit">
                    <PhoneField v-if="isPhone" id="prompt" v-model="value" name="value" rules="required" :label />
                    <PasswordField v-else-if="isPassword" id="prompt" v-model="value" name="value" rules="required" :label />
                    <InputField v-else :type id="prompt" v-model="value" name="value" rules="required" :label />
                </Form>
            </div>
        </div>

        <template #footer>
            <button type="button" class="btn btn-sm btn-primary" @click="handleConfirm">
                {{ okText }}
            </button>
        </template>
    </Modal>
</template>

<script lang="ts">
import { Component, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'
import Alert from './Alert.vue'
import Form from './Form.vue'
import InputField from './InputField.vue'
import Modal from './Modal.vue'
import PasswordField from './PasswordField.vue'
import PhoneField from './PhoneField.vue'

@Component({
    components: {
        Alert,
        Modal,
        Form,
        InputField,
        PasswordField,
        PhoneField
    },
})
class PromptDialog extends Vue {
    error_message = ''

    @Ref('alert')
    readonly alert!: InstanceType<typeof Alert>

    @Watch('error_message')
    onErrorMessageChanged(value: string): void {
        if (value?.length > 0) {
            this.alert?.show()
        } else {
            this.alert?.hide()
        }
    }

    @Ref('modal')
    readonly modal!: InstanceType<typeof Modal>

    @Ref('form')
    readonly form!: InstanceType<typeof Form>

    @Prop({ type: String, required: true })
    readonly title!: string

    @Prop({ type: String, required: true })
    readonly message!: string

    @Prop({ type: String, default: 'text' })
    readonly type!: string

    @Prop({ type: String, default: 'Response' })
    readonly label!: string

    @Prop({ type: String, default: 'OK' })
    readonly okText!: string

    @Prop({ type: Function, required: true })
    readonly onConfirm!: (value: string) => void

    @Prop({ type: Function, required: true })
    readonly onCancel!: () => void

    value = ''
    settled = false

    get isPassword() {
        return this.type === 'password'
    }


    get isPhone() {
        return this.type === 'phone'
    }


    mounted() {
        this.modal.onShowModal()
    }

    handleConfirm() {
        this.form.submit()
    }

    handleSubmit() {
        this.settled = true
        this.onConfirm(this.value)
        this.modal?.onHideModal()
    }

    handleCancel() {
        this.settled = true
        this.onCancel()
        this.modal?.onHideModal()
    }

    handleHidden() {
        if (this.settled) {
            return
        }

        this.settled = true
        this.onCancel()
    }
}

export default toNative(PromptDialog)
</script>
