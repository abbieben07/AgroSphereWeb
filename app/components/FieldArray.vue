<template>
    <Row>
        <Col class="col">
        <div class="d-flex align-items-center justify-content-center gap-2">
            <button type="button" class="btn btn-danger rounded" :disabled="fields.length === 0" @click="removeField"><i class="fas fa-minus" /></button>
            <button type="button" class="btn btn-success rounded" @click="addField"><i class="fas fa-plus" /></button>
        </div>
        </Col>
    </Row>
    <Row>
        <Col class="col">
        <slot :fields="fields" />
        </Col>
    </Row>

</template>

<script lang="ts">
import { useFieldArray } from 'vee-validate'
import { Component, Prop, Setup, toNative, Vue } from 'vue-facing-decorator'
import Col from './Col.vue'
import Row from './Row.vue'


@Component({
    components: {
        Row,
        Col,
    },
    emits: ["values"]
})
class FieldArray extends Vue {
    local = false

    @Setup((props) => useFieldArray(props.name))
    readonly field_array!: ReturnType<typeof useFieldArray>

    @Prop({ type: Array, default: () => [] })
    readonly data!: unknown[]

    @Prop({ type: String })
    readonly name!: string

    get fields() {
        return this.field_array.fields.value
    }

    mounted(): void {
        this.data.forEach((item) => this.field_array.push(item))

        let data = localStorage.getItem(location.pathname)
        if (data) {
            let values = JSON.parse(data)
            for (let key in values) {
                if (Array.isArray(values[key]) && key === this.name) {
                    this.$emit("values", values[key])
                    for (let value of values[key]) {
                        this.field_array.push(value)
                    }
                }
            }
        }

        this.local = true
    }

    addField(): void {
        this.field_array.push('')
    }

    removeField(): void {
        this.field_array.remove(this.fields.length - 1)
    }
}

export default toNative(FieldArray)
</script>
