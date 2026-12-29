<template>
    <div class="quill-editor" :class="state">
        <div ref="view" style="height: 200px;" />
        <slot name="error" />
    </div>
</template>

<script lang="ts">
import type { Delta, QuillOptions } from 'quill'
import Quill from 'quill'
import { Component, Model, Prop, Ref, toNative, Vue, Watch } from 'vue-facing-decorator'

@Component()
class QuillEditor extends Vue {
    editor!: Quill

    @Ref('view')
    readonly view !: HTMLElement

    @Model({ type: Object })
    value !: Delta

    @Prop({ type: String, default: '' })
    readonly label !: string

    @Prop({ type: Object, default: () => ({}) })
    options !: QuillOptions

    @Prop({ type: String, default: '' })
    readonly state !: string

    get defaults(): Partial<QuillOptions> {
        return {
            debug: 'error',
            placeholder: this.label,
            theme: 'snow',
            ...this.options, // Merge user-provided options
        }
    }

    mounted() {
        this.editor = new Quill(this.view, this.defaults)

        // Set initial content if value exists
        if (this.value) {
            this.editor.setContents(this.value)
        }

        this.editor.on("text-change", () => this.value = this.editor.getContents())
    }

    @Watch('value')
    onValueChanged(newValue: Delta) {
        if (!this.editor) {
            return
        }

        // Only update if the content is different to avoid infinite loops
        const currentContents = this.editor.getContents()
        if (JSON.stringify(currentContents) !== JSON.stringify(newValue)) {
            this.editor.setContents(newValue || { ops: [] })
        }
    }
}

export default toNative(QuillEditor)
</script>
<style lang="scss">
@use "sass:color";
@import "quill/dist/quill.core.css";
@import "quill/dist/quill.snow.css";
@import "quill/dist/quill.bubble.css";
@import "../../scss/variables";

// Bootstrap-themed overrides for the Quill "snow" toolbar/editor.
.ql-toolbar.ql-snow {
    background-color: var(--bs-light, #{$light});
    border: var(--bs-border-width, 1px) solid var(--bs-border-color, #{$neutral});
    border-top-left-radius: var(--bs-border-radius, 0.375rem);
    border-top-right-radius: var(--bs-border-radius, 0.375rem);
}

.ql-container.ql-snow {
    background-color: var(--bs-body-bg, #{$white});
    border: var(--bs-border-width, 1px) solid var(--bs-border-color, #{$neutral});
    border-top: none;
    border-bottom-left-radius: var(--bs-border-radius, 0.375rem);
    border-bottom-right-radius: var(--bs-border-radius, 0.375rem);
    font-family: $font-family-sans-serif;
}

.ql-editor {
    min-height: 160px;
    color: var(--bs-body-color, #{$dark});

    &.ql-blank::before {
        color: var(--bs-secondary-color, #{$neutral});
        font-style: normal;
    }
}

// Icons/text default to neutral, then switch to primary on hover/active/focus.
.ql-snow {
    .ql-stroke {
        stroke: $neutral;
    }

    .ql-fill {
        fill: $neutral;
    }

    .ql-picker-label,
    .ql-picker-item {
        color: $neutral;
    }

    button:hover,
    button:focus,
    .ql-picker-label:hover {
        color: $primary;

        .ql-stroke {
            stroke: $primary;
        }

        .ql-fill {
            fill: $primary;
        }
    }

    button.ql-active,
    .ql-picker-label.ql-active,
    .ql-picker-item.ql-selected {
        color: $primary;

        .ql-stroke {
            stroke: $primary;
        }

        .ql-fill {
            fill: $primary;
        }
    }

    .ql-picker-options {
        background-color: $white;
        border: 1px solid $neutral;
        border-radius: var(--bs-border-radius, 0.375rem);
        box-shadow: 0 0.25rem 0.5rem rgba($black, 0.08);
    }
}

// Match Bootstrap's focus ring on the whole editor when it has focus.
.quill-editor:has(.ql-editor:focus) {
    .ql-toolbar.ql-snow {
        border-color: color.adjust($primary, $lightness: 10%);
    }

    .ql-container.ql-snow {
        border-color: color.adjust($primary, $lightness: 10%);
        box-shadow: 0 0 0 0.25rem rgba($primary, 0.25);
    }
}

// Mirror Bootstrap's .form-control validation styling on the toolbar/editor.
.quill-editor.is-valid {
    .ql-toolbar.ql-snow,
    .ql-container.ql-snow {
        border-color: $success;
    }

    &:has(.ql-editor:focus) {
        .ql-toolbar.ql-snow,
        .ql-container.ql-snow {
            border-color: $success;
        }

        .ql-container.ql-snow {
            box-shadow: 0 0 0 0.25rem rgba($success, 0.25);
        }
    }
}

.quill-editor.is-invalid {
    .ql-toolbar.ql-snow,
    .ql-container.ql-snow {
        border-color: $danger;
    }

    &:has(.ql-editor:focus) {
        .ql-toolbar.ql-snow,
        .ql-container.ql-snow {
            border-color: $danger;
        }

        .ql-container.ql-snow {
            box-shadow: 0 0 0 0.25rem rgba($danger, 0.25);
        }
    }
}
</style>
