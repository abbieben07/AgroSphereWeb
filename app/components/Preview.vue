<template>
    <div class="thumb" :class="{ 'thumb--disabled': !hasMedia }" :role="hasMedia ? 'button' : undefined" :tabindex="hasMedia ? 0 : undefined" :aria-disabled="!hasMedia" @click="onOpen" @keydown.enter.prevent="onOpen" @keydown.space.prevent="onOpen">
        <img v-if="media?.thumb" class="thumb__image" :src="media?.thumb" :alt="name" />
        <div v-else class="thumb__placeholder">
            <i class="fa fa-file" aria-hidden="true" />
            <span>{{ placeholder }}</span>
        </div>
        <span class="thumb__label">{{ name }}</span>
    </div>
</template>
<script lang="ts">
import type Media from '@/models/Media'
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'
import { useDocumentModal } from '../composables/useDocumentModal'

@Component
class Preview extends Vue {
    image = '';

    @Prop({ type: Object, default: null })
    readonly media!: Media | null

    @Prop({ type: String, required: false })
    readonly label!: string

    get hasMedia() {
        return !!this.media
    }

    get name() {
        return this.label ?? this.media?.name ?? this.placeholder
    }

    get placeholder() {
        return 'No document'
    }


    onOpen() {
        if (!this.media) {
            return
        }

        useDocumentModal().openDocument({
            media: this.media,
            title: this.name,
        })
    }
}

export default toNative(Preview)
</script>
<style lang="scss" scoped>
.thumb {
    width: 100%;
    max-width: 180px;
    aspect-ratio: 1 / 1;
    background: linear-gradient(180deg, #3a3f46 0%, #22262d 100%);
    position: relative;
    overflow: hidden;
    border-radius: 16px;
    box-shadow: 0 10px 22px rgba(0, 0, 0, 0.12);
    cursor: pointer;
    transition: transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out, opacity 0.2s ease-in-out;
    display: flex;
    align-items: center;
    justify-content: center;

    &__image {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: center;
        display: block;
    }

    &__placeholder {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        color: rgba(255, 255, 255, 0.85);
        text-align: center;
        padding: 1rem;

        i {
            font-size: 2rem;
        }
    }

    &__label {
        width: 100%;
        padding: 0.65rem 0.75rem;
        position: absolute;
        bottom: 0;
        left: 0;
        color: white;
        background: linear-gradient(0deg, rgba(0, 0, 0, 0.88) 0%, rgba(0, 0, 0, 0) 100%);
        font-size: 0.85rem;
        font-weight: 600;
        line-height: 1.2;
        text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
    }

    &:hover {
        transform: translateY(-2px) scale(1.02);
        box-shadow: 0 14px 28px rgba(0, 0, 0, 0.18);
    }

    &--disabled {
        cursor: default;
        opacity: 0.72;
        pointer-events: none;
    }

    &--disabled:hover {
        transform: none;
        box-shadow: 0 10px 22px rgba(0, 0, 0, 0.12);
    }
}
</style>
