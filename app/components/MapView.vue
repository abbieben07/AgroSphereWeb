<template>
    <Block>
        <Map ref="map" />
        <Row>
            <Col class="text-center">
                Select Year: {{ year }}
            </Col>
        </Row>
        <Row>
            <Col>
                <Range v-model="year" :min="2010" :max="2020" />
            </Col>
        </Row>
        <div v-show="loading" class="text-center mt-3">
            <div class="spinner-border text-secondary" role="status">
                <span class="visually-hidden">Rendering...</span>
            </div>
        </div>
    </Block>
</template>
<script lang="ts">
import { Component, Ref, toNative, Vue } from 'vue-facing-decorator'
import Col from './Col.vue'
import Map from './Map.vue'
import Row from './Row.vue'

@Component({
    components: {
        Col,
        Row,
    },
})
class MapView extends Vue {
    @Ref('map')
    readonly map!: InstanceType<typeof Map>

    year = 2020;

    loading = true

    get olMap() {
        return this.map.olMap
    }

    mounted() {
        this.olMap.on('postrender', () => (this.loading = false))
        this.olMap.on('loadstart', () => (this.loading = true))
        this.olMap.on('loadend', () => (this.loading = false))
    }
}

export default toNative(MapView)
</script>
