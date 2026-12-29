import { Status as ApprovalStatus } from '@/models/Approval'
import { MoneyData } from '@/models/Money'
import { Status as TransactionStatus } from '@/models/Transaction'
import Gate from '@/ts/gate'
import { label, Renderer } from '@/ts/utils'
import parsePhoneNumber from 'libphonenumber-js'
import { DateTime } from 'luxon'

// @ts-nocheck
export class CellRender {
	static text() {
		return (data) => `<span>${data}</span>`
	}

	static approval() {
		return (data) => {
			switch (data) {
				case ApprovalStatus.PENDING:
					return '<span class="text-warning">PENDING</span>'
				case ApprovalStatus.APPROVED:
					return '<span class="text-success">APPROVED</span>'
				case ApprovalStatus.REJECTED:
					return '<span class="text-danger">REJECTED</span>'
				default:
					return '<span class="text-info">N/A</span>'
			}
		}
	}

	static status() {
		return (data) => {
			switch (data) {
				case TransactionStatus.PENDING:
					return '<span class="badge text-bg-warning">PENDING</span>'
				case TransactionStatus.SUCCESSFUL:
					return '<span class="badge text-bg-success">SUCCESSFUL</span>'
				case TransactionStatus.FAILED:
					return '<span class="badge text-bg-danger">FAILED</span>'
				default:
					return '<i class="text-muted">N/A</i>'
			}
		}
	}

	static boolean() {
		return (data) => {
			switch (data) {
				case true:
					return '<span class="text-success">TRUE</span>'
				case false:
					return '<span class="text-danger">FALSE</span>'
				default:
					return '<i class="text-muted">N/A</i>'
			}
		}
	}

	static date(format = 'MMM dd, yyyy HH:mm') {
		//format = 'MMM DD, YYYY hh:mm A'
		return (data) => {
			if (!data) return '<i class="text-muted">N/A</i>'
			let date = DateTime.fromISO(data, { zone: 'utc' })
			return date.toFormat(format)
		}
	}

	static actions(gate?: Gate, { view = true, update = true, trash = true, forceDelete = true } = {}) {
		return (data, _type, row): string => {
			const canView = gate?.allow('view', row)
			const canUpdate = gate?.allow('update', row)
			const canDelete = gate?.allow('delete', row)
			const canForceDelete = gate?.admin()

			let actions = '<div class="d-inline-flex align-items-center gap-2 rounded-3 bg-body-tertiary p-2" role="group" aria-label="Record actions">'
			if (canView) {
				actions += view ? `<a class="btn btn-alt-info d-inline-flex align-items-center justify-content-center px-2" title="View record" aria-label="View record" href="${data.single}"><i class="fa fa-eye" aria-hidden="true"></i></a>` : ''
			}
			if (canUpdate) {
				actions += update ? `<a class="btn btn-alt-primary d-inline-flex align-items-center justify-content-center px-2" title="Update record" aria-label="Update record" href="${data.update}"><i class="fas fa-pencil-alt" aria-hidden="true"></i></a>` : ''
			}

			if (canDelete) {
				if (row.deleted_at) {
					actions += trash ? `<button type="button" class="btn btn-alt-warning restore d-inline-flex align-items-center justify-content-center px-2" data-id="${row.id}" title="Restore record" aria-label="Restore record"><i class="fa fa-trash-restore" aria-hidden="true"></i></button>` : ''
				} else {
					actions += trash ? `<button type="button" class="btn btn-alt-danger delete d-inline-flex align-items-center justify-content-center px-2" data-id="${row.id}" title="Delete record" aria-label="Delete record"><i class="fa fa-trash" aria-hidden="true"></i></button>` : ''
				}
			}

			if (canForceDelete) {
				actions += forceDelete ? `<button type="button" class="btn btn-alt-danger clear d-inline-flex align-items-center justify-content-center px-2" data-id="${row.id}" title="Permanently delete record" aria-label="Permanently delete record"><i class="fa fa-ban" aria-hidden="true"></i></button>` : ''
			}
			actions += '</div>'
			return actions
		}
	}

	static title() {
		return (data, _type, row: any): string => {
			let title = ''
			let link = ''
			if (typeof data === 'object') {
				title = data?.title
				link = data?.url?.single
			} else if (typeof data === 'string') {
				title = data
				link = row?.url?.single
			}

			let html = `<a href="${link}" data-route="${link}"><span class="d-flex align-self-center text-capitalize">${title}</span></a>`

			return html
		}
	}

	static link() {
		return (data, _type, row) => `<a href="${row.url.single}" data-route="${row.url.single}">${data}</a>`
	}

	static money(currency: string = 'NGN') {
		return (data: MoneyData | number) => Renderer.money(data, currency)
	}

	static avatar() {
		return (data): string => `<img src="${data}" class="img-fluid img-thumbnail rounded-circle avatar"/>`
	}

	static enums(action) {
		return (data): string => action(data)
	}

	static phone() {
		return (data?: string) => (data ? FormatPhone(data) : null)
	}

	static admin() {
		return (data) => `<button type="button" class="btn btn-sm btn-alt-danger clear d-inline-flex align-items-center justify-content-center px-2" data-id="${data}" title="Permanently delete record" aria-label="Permanently delete record"><i class="fa fa-ban" aria-hidden="true"></i></button>`
	}

	static label() {
		return (data) => (data ? `<span class="text-secondary">${label(data)}</span>` : '<i class="text-muted">N/A</i>')
	}

	static number() {
		return (data) => Renderer.number(data)
	}

	static upper() {
		return (data) => (data ? `<span class="text-uppercase">${data}</span>` : '<i class="text-muted">N/A</i>')
	}
}

export const Column = {
	actions(gate: any, ability?: any) {
		return {
			title: 'Actions',
			data: 'url',
			class: 'text-center text-nowrap w-auto',
			render: CellRender.actions(gate, ability),
		}
	},
}

export const SearchBuilder = {
	liveSearch: false,
	enterSearch: true,
	conditions: {
		num: {
			// '!=': null,
			// '<>': {
			// 	conditionName: 'Not',
			// 	init: (that, fn, preDefined) =>
			// 		$('<input/>')
			// 			.addClass(that.classes.value)
			// 			.addClass(that.classes.input)
			// 			.on('input', () => fn(that, this)),
			// 	inputValue: (el: JQuery<HTMLInputElement>, that) => [$(el[0]).val()],
			// 	isInputValid: (el: Array<JQuery<HTMLInputElement>>, that) => $(el[0]).val().length > 0,
			// 	search: (value, comparison) => value != comparison,
			// },
		},
		string: {
			starts: null,
			ends: null,
			'!starts': null,
			'!ends': null,
			like: null,
		},
	},
}

export const SearchPanes = {
	cascadePanes: true,
	layout: 'columns-4',
}

const FormatPhone = (value: string) => parsePhoneNumber(value)?.formatInternational() ?? '<i>N/A</i>'
