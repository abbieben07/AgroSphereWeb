import flatpickr from 'flatpickr'
import { DateTime } from 'luxon'
export function quarterPickerPlugin(): flatpickr.Options.Plugin {
    return function (fp) {
        function getQuarter(month) {
            return Math.floor(month / 3) + 1
        }

        function isQuarterInFuture(year: number, quarter: number) {
            const now = DateTime.now()
            const currentQuarter = Math.floor((now.month - 1) / 3) + 1

            if (year > now.year) {
                return true
            }

            if (year === now.year && quarter >= currentQuarter) {
                return true
            }

            return false
        }

        function updateYearLabel() {
            const yearLabel = fp.calendarContainer.querySelector('.flatpickr-quarter-year span')
            if (yearLabel) {
                yearLabel.textContent = fp.currentYear.toString()
            }
        }

        function highlightSelectedQuarter() {
            const quarterRows = fp.calendarContainer.querySelectorAll('.quarter-row')
            quarterRows.forEach((row) => row.classList.remove('selected'))

            if (fp.selectedDates.length > 0) {
                const selectedDate = fp.selectedDates[0]
                if (selectedDate.getFullYear() !== fp.currentYear) {
                    return
                }

                const currentMonth = selectedDate.getMonth()
                const currentQuarter = getQuarter(currentMonth)

                const selectedRow = fp.calendarContainer.querySelector(`.quarter-row[data-quarter="${currentQuarter}"]`)
                if (selectedRow) {
                    selectedRow.classList.add('selected')
                }
            }
        }

        function updateDisabledQuarters() {
            const quarterRows = fp.calendarContainer.querySelectorAll<HTMLDivElement>('.quarter-row')

            quarterRows.forEach((row) => {
                const quarter = Number(row.getAttribute('data-quarter'))
                const isFuture = isQuarterInFuture(fp.currentYear, quarter)

                row.classList.toggle('disabled', isFuture)
                row.setAttribute('aria-disabled', isFuture ? 'true' : 'false')

                const monthButtons = row.querySelectorAll<HTMLButtonElement>('.month-btn')
                monthButtons.forEach((button) => {
                    button.disabled = isFuture
                })
            })
        }

        function updateYearNavigationState() {
            const nextButton = fp.calendarContainer.querySelector<HTMLButtonElement>('.flatpickr-quarter-year .next-year')
            if (!nextButton) {
                return
            }

            const nowYear = DateTime.now().year
            nextButton.disabled = fp.currentYear >= nowYear
        }

        function buildQuarterUI() {
            const container = document.createElement('div')
            container.className = 'flatpickr-quarters'

            const yearNav = document.createElement('div')
            yearNav.className = 'flatpickr-quarter-year'

            const prev = document.createElement('button')
            prev.innerHTML = '‹'
            prev.type = 'button'
            prev.onclick = () => {
                fp.currentYear--
                updateYearLabel()
                updateDisabledQuarters()
                updateYearNavigationState()
                highlightSelectedQuarter()
            }

            const next = document.createElement('button')
            next.innerHTML = '›'
            next.type = 'button'
            next.className = 'next-year'
            next.onclick = () => {
                if (fp.currentYear >= DateTime.now().year) {
                    return
                }

                fp.currentYear++
                updateYearLabel()
                updateDisabledQuarters()
                updateYearNavigationState()
                highlightSelectedQuarter()
            }

            const yearLabel = document.createElement('span')
            yearLabel.textContent = fp.currentYear.toString()

            yearNav.append(prev, yearLabel, next)

            const monthsGrid = document.createElement('div')
            monthsGrid.className = 'flatpickr-quarter-grid'

            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

            // Create 4 quarter rows
            for (let quarter = 1; quarter <= 4; quarter++) {
                const quarterRow = document.createElement('div')
                quarterRow.className = 'quarter-row'
                quarterRow.setAttribute('data-quarter', quarter.toString())

                // Add 3 month buttons for this quarter
                const quarterStartMonth = (quarter - 1) * 3
                for (let i = 0; i < 3; i++) {
                    const monthIndex = quarterStartMonth + i
                    const monthBtn = document.createElement('button')
                    monthBtn.type = 'button'
                    monthBtn.className = 'month-btn'
                    monthBtn.textContent = monthNames[monthIndex]
                    quarterRow.appendChild(monthBtn)
                }

                // Make the entire row clickable
                quarterRow.onclick = () => {
                    if (isQuarterInFuture(fp.currentYear, quarter)) {
                        return
                    }

                    const quarterStartMonth = (quarter - 1) * 3
                    fp.setDate(new Date(fp.currentYear, quarterStartMonth, 1), true)
                    fp.close()

                    // Highlight the selected row
                    const quarterRows = fp.calendarContainer.querySelectorAll('.quarter-row')
                    quarterRows.forEach((row) => row.classList.remove('selected'))
                    quarterRow.classList.add('selected')
                }

                monthsGrid.appendChild(quarterRow)
            }

            container.append(yearNav, monthsGrid)
            fp.calendarContainer.appendChild(container)
            updateDisabledQuarters()
            updateYearNavigationState()
        }

        return {
            onReady() {
                fp.calendarContainer.innerHTML = ''
                buildQuarterUI()

                // Highlight the selected quarter if there's already a value
                if (fp.selectedDates.length > 0) {
                    const date = fp.selectedDates[0]
                    fp.currentYear = date.getFullYear()
                    fp.currentMonth = date.getMonth()
                    updateYearLabel()
                    updateDisabledQuarters()
                    updateYearNavigationState()
                    highlightSelectedQuarter()
                }
            },
            onChange(selectedDates) {
                if (!selectedDates.length) return

                const date = selectedDates[0]
                fp.input.value = DateTime.fromJSDate(date).toFormat('yyyy-Qq')
            },
            onValueUpdate(selectedDates) {
                if (!selectedDates.length) return

                const date = selectedDates[0]
                fp.currentYear = date.getFullYear()
                fp.currentMonth = date.getMonth()
                updateYearLabel()
                updateDisabledQuarters()
                updateYearNavigationState()
                highlightSelectedQuarter()
            },
        }
    }
}
