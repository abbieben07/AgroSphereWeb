<script lang="ts">
import type { ApprovalDecision } from '@/models/Approval'
import { Component, Prop, toNative, Vue } from 'vue-facing-decorator'

interface HistoryRow extends ApprovalDecision {
    stageName?: string
    label?: string
}

@Component
class ApprovalHistory extends Vue {
    @Prop({ type: Array, required: true })
    readonly decisions!: HistoryRow[]

    @Prop({ type: Boolean, default: false })
    readonly showStages!: boolean

    readonly labels = { approved: 'Approved', rejected: 'Rejected', pending: 'Pending' }
}

export default toNative(ApprovalHistory)
</script>

<template>
    <details>
        <summary class="fw-semibold">Approval History ({{ decisions.length }})</summary>
        <div class="table-responsive mt-3">
            <table class="table table-hover align-middle fs-sm mb-0">
                <thead>
                    <tr>
                        <th v-if="showStages">Submission</th>
                        <th v-if="showStages">Stage</th>
                        <th>Decision</th>
                        <th>Officer</th>
                        <th>Date</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="decision in decisions" :key="decision.id">
                        <td v-if="showStages">{{ decision.cycle ? '#' + decision.cycle : 'Unknown' }}</td>
                        <td v-if="showStages">{{ decision.stageName ?? 'Unknown stage' }}</td>
                        <td>
                            <details>
                                <summary :class="{ 'text-danger': decision.status === 'rejected', 'text-success': decision.status === 'approved' }">
                                    {{ decision.label ?? labels[decision.status] }}
                                </summary>
                                <p class="mt-2 mb-0 text-break">{{ decision.remark || 'No remarks recorded.' }}</p>
                            </details>
                        </td>
                        <td>
                            {{ decision.officer || 'Unknown officer' }}
                            <div class="text-muted text-capitalize">{{ decision.role }}</div>
                        </td>
                        <td class="text-nowrap">{{ decision.created_at ? $render.date(decision.created_at) : 'Unknown' }}</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </details>
</template>
