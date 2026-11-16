'use client'

import { CalendarDays, CodeXml, Copy, Download } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '#/lib/utils'

import locations from './_data/locations.json'
import vacancyData from './_data/vacancies.json'
import { SpaceTimeline } from './space-timeline'

import './space-finder.css'

const spaceControlClassName =
  'space-finder-control w-full min-w-0 rounded-lg border border-black/10 bg-white/70 px-3 py-2.5 text-gray-900 shadow-md backdrop-blur-xl transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:border-white/10 dark:bg-gray-700/80 dark:text-gray-100'

const calendarActionClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-white/70 px-5 py-2.5 text-gray-600 shadow-md backdrop-blur-xl transition-[background-color,box-shadow] hover:bg-white hover:shadow-lg active:bg-gray-100 active:shadow-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 dark:bg-gray-700/80 dark:text-gray-100 dark:hover:bg-gray-600/80 dark:active:bg-gray-900/80'
const calendarUrl =
  'https://raw.githubusercontent.com/Jkker/nyu-academic-calendar/main/data/nyu-academic-calendar.ics'
const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
interface Building {
  lat: number
  lng: number
  borough: string | null
  rooms: Record<string, Record<string, string[][]>>
}
const buildings: Record<string, Building> = vacancyData
const boroughs: Record<string, string[]> = locations

/* eslint-disable react/iframe-missing-sandbox -- Google Calendar is on a separate origin and needs both scripts and storage. */
export function CalendarSubscriber() {
  const [message, setMessage] = useState('')
  const [previewLoaded, setPreviewLoaded] = useState(false)
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <a
          className={cn(
            calendarActionClass,
            'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 dark:bg-primary-600 dark:hover:bg-primary-700 dark:active:bg-primary-800',
          )}
          href="https://calendar.google.com/calendar/render?cid=sktp959jhf7jdo1vc4v40mpo7r4jqckd@import.calendar.google.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <CalendarDays size={18} aria-hidden="true" />
          Google Calendar
        </a>
        <button
          type="button"
          className={calendarActionClass}
          onClick={async () => {
            try {
              const response = await fetch(calendarUrl)
              if (!response.ok) throw new Error('Failed to fetch calendar')
              const url = URL.createObjectURL(await response.blob())
              const link = document.createElement('a')
              link.href = url
              link.download = 'nyu-academic-calendar.ics'
              link.click()
              setTimeout(() => URL.revokeObjectURL(url), 30_000)
            } catch {
              setMessage('Unable to download the calendar. Please try again.')
            }
          }}
        >
          <Download size={18} aria-hidden="true" />
          Download .ics
        </button>
        <button
          type="button"
          className={calendarActionClass}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(calendarUrl)
              setMessage('Copied!')
            } catch {
              setMessage(`Copy this subscription URL: ${calendarUrl}`)
            }
          }}
        >
          <Copy size={18} aria-hidden="true" />
          Copy ICS URL
        </button>
        <a
          className={calendarActionClass}
          href="https://github.com/Jkker/nyu-academic-calendar"
          target="_blank"
          rel="noopener noreferrer"
        >
          <CodeXml size={18} aria-hidden="true" />
          View Project
        </a>
      </div>
      <p role="status" className="wrap-break-word">
        {message}
      </p>
      <section aria-label="Calendar preview" className="h-100 w-full">
        {previewLoaded ? (
          <iframe
            sandbox="allow-scripts allow-same-origin allow-popups"
            title="Google Calendar"
            src="https://calendar.google.com/calendar/embed?showTitle=0&showCalendars=0&showPrint=0&src=c2t0cDk1OWpoZjdqZG8xdmM0djQwbXBvN3I0anFja2RAaW1wb3J0LmNhbGVuZGFyLmdvb2dsZS5jb20"
            className="h-100 w-full rounded border-0"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 rounded bg-gray-100 px-6 text-center text-gray-900 dark:bg-gray-800 dark:text-gray-100">
            <h2 className="text-xl font-semibold">Calendar preview</h2>
            <p className="max-w-md text-sm text-gray-600 dark:text-gray-300">
              Load the preview to connect to Google Calendar. Google may use cookies.
            </p>
            <button
              type="button"
              className={calendarActionClass}
              onClick={() => setPreviewLoaded(true)}
            >
              <CalendarDays size={18} aria-hidden="true" />
              Load Google Calendar
            </button>
          </div>
        )}
      </section>
    </div>
  )
}

/* eslint-enable react/iframe-missing-sandbox */

export function SpaceFinder() {
  const [borough, setBorough] = useState('Manhattan')
  const [building, setBuilding] = useState('Bobst Library')
  const [weekday, setWeekday] = useState('0')
  const [time, setTime] = useState('any')
  const [message, setMessage] = useState('')
  const [nearest, setNearest] = useState<string[]>([])
  const options = nearest.length ? nearest : (boroughs[borough] ?? []).toSorted()
  const rooms = Object.entries(buildings[building]?.rooms ?? {})
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const date = new Date()
      setNow(date)
      setWeekday(String((date.getDay() + 6) % 7))
    })
    const timer = setInterval(() => setNow(new Date()), 60_000)
    return () => {
      cancelAnimationFrame(frame)
      clearInterval(timer)
    }
  }, [])
  const currentMinutes = now.getHours() * 60 + now.getMinutes()
  const matches = rooms.flatMap(([room, days]) => {
    const periods = (days[weekday] ?? []).filter(([start, end]) => {
      const startMinutes = minutes(start ?? '')
      const endMinutes = minutes(end ?? '')
      return (
        endMinutes - startMinutes >= 30 &&
        (time !== 'now' || (startMinutes <= currentMinutes && endMinutes >= currentMinutes))
      )
    })
    return periods.length ? [{ room, periods }] : []
  })
  return (
    <div className="space-finder-finder w-full min-w-0 space-y-4 p-2 md:space-y-8">
      <p>Find a place to chill-out when you are on campus.</p>
      <p className="text-sm">Schedule data: Fall 2022. Check current room availability with NYU.</p>
      <div className="space-finder-controls grid grid-cols-2 items-end gap-2 text-sm md:grid-cols-5 md:gap-4">
        <label className="flex min-w-0 flex-col gap-1">
          Borough
          <select
            className={spaceControlClassName}
            value={borough}
            onChange={(event) => {
              const next = event.target.value
              setBorough(next)
              setNearest([])
              setBuilding(boroughs[next]?.toSorted()[0] ?? '')
            }}
          >
            {Object.keys(boroughs)
              .toSorted()
              .map((name) => (
                <option key={name}>{name}</option>
              ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1 md:col-span-2">
          Building
          <select
            className={spaceControlClassName}
            value={building}
            onChange={(event) => setBuilding(event.target.value)}
          >
            {options.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          Weekday
          <select
            className={spaceControlClassName}
            value={weekday}
            onChange={(event) => setWeekday(event.target.value)}
          >
            {weekdays.map((day, index) => (
              <option value={index} key={day}>
                {day}
              </option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-1">
          Time
          <select
            className={spaceControlClassName}
            value={time}
            onChange={(event) => {
              setTime(event.target.value)
              setNow(new Date())
            }}
          >
            <option value="any">Any time</option>
            <option value="now">Now</option>
          </select>
        </label>
      </div>
      <button
        type="button"
        className="space-finder-gps inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-600 px-5 py-2.5 font-medium text-white shadow-md transition-colors hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        aria-label="Find nearby buildings using GPS"
        onClick={() => {
          if (!navigator.geolocation) {
            setMessage('Location is not available in this browser.')
            return
          }
          setMessage('Finding nearby buildings…')
          navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
              const ranked = Object.entries(buildings)
                .toSorted(([, a], [, b]) => distance(coords, a) - distance(coords, b))
                .slice(0, 15)
                .map(([name]) => name)
              setNearest(ranked)
              const first = ranked[0]
              if (first) {
                setBuilding(first)
                setBorough(buildings[first]?.borough ?? borough)
              }
              setMessage('Showing the nearest buildings.')
            },
            () => setMessage('Location is not enabled. Select a borough and building instead.'),
            { timeout: 10_000 },
          )
        }}
      >
        GPS
      </button>
      <p role="status">{message}</p>
      <SpaceTimeline
        matches={matches}
        weekday={weekdays[Number(weekday)] ?? ''}
        currentMinutes={currentMinutes}
        showNow={Number(weekday) === (now.getDay() + 6) % 7}
      />
    </div>
  )
}

function minutes(time: string) {
  const [hours = 0, remainder = 0] = time.split(':').map(Number)
  return hours * 60 + remainder
}

function distance(coords: GeolocationCoordinates, building: Building) {
  return (
    (building.lat - coords.latitude) ** 2 +
    ((building.lng - coords.longitude) * Math.cos((coords.latitude * Math.PI) / 180)) ** 2
  )
}
