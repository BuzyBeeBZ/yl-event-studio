import { DayPicker } from '@daypicker/react'
import { useId, useRef, useState } from 'react'
import '@daypicker/react/style.css'

export default function ContactDateField() {
  const inputId = useId()
  const calendarId = useId()
  const inputRef = useRef(null)
  const triggerRef = useRef(null)
  const calendarRef = useRef(null)
  const [calendar, setCalendar] = useState(null)
  const supportsPopover = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype

  function handleCalendarToggle(event) {
    if (event.newState === 'closed') {
      setCalendar(null)
      return
    }

    let selected
    const value = inputRef.current.value
    if (value) {
      const [year, month, day] = value.split('-').map(Number)
      selected = new Date()
      selected.setFullYear(year, month - 1, day)
    }
    setCalendar({ selected })
  }

  function selectDate(date) {
    const year = String(date.getFullYear()).padStart(4, '0')
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    inputRef.current.value = `${year}-${month}-${day}`
    calendarRef.current.hidePopover()
    triggerRef.current.focus()
  }

  return (
    <div className="contact-field">
      <label htmlFor={inputId}>Event Date</label>
      <div className="contact-date-input" data-custom-calendar={supportsPopover || undefined}>
        <input autoComplete="off" id={inputId} name="event_date" ref={inputRef} required type="date" />
        {supportsPopover && (
          <button aria-haspopup="dialog" aria-label="Choose event date" className="contact-date-trigger" popoverTarget={calendarId} ref={triggerRef} type="button">
            <img alt="" height="20" src="/contact-calendar.svg" width="20" />
          </button>
        )}
      </div>
      {supportsPopover && (
        <div aria-label="Event date calendar" className="contact-date-calendar" id={calendarId} onToggle={handleCalendarToggle} popover="auto" ref={calendarRef} role="dialog">
          {calendar && (
            <DayPicker
              autoFocus
              defaultMonth={calendar.selected}
              mode="single"
              navLayout="after"
              onSelect={selectDate}
              required
              selected={calendar.selected}
            />
          )}
        </div>
      )}
    </div>
  )
}
