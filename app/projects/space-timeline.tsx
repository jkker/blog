const colors = [
  'bg-red-400 dark:bg-red-700',
  'bg-orange-400 dark:bg-orange-700',
  'bg-yellow-400 dark:bg-yellow-700',
  'bg-lime-400 dark:bg-lime-700',
  'bg-green-400 dark:bg-green-700',
  'bg-teal-400 dark:bg-teal-700',
  'bg-cyan-400 dark:bg-cyan-700',
  'bg-blue-400 dark:bg-blue-700',
  'bg-indigo-400 dark:bg-indigo-700',
  'bg-purple-400 dark:bg-purple-700',
  'bg-fuchsia-400 dark:bg-fuchsia-700',
  'bg-rose-400 dark:bg-rose-700',
]
const times = Array.from({ length: 29 }, (_, index) => {
  const minute = 480 + index * 30
  return `${Math.floor(minute / 60)}:${String(minute % 60).padStart(2, '0')}`
})

export function SpaceTimeline({ matches, weekday, currentMinutes, showNow }: SpaceTimeline.Props) {
  return (
    <section
      className="space-finder-panel min-w-0 rounded-lg bg-white py-4 text-gray-900 shadow-md dark:bg-gray-800 dark:text-gray-100"
      aria-label={`Available rooms — ${weekday}`}
    >
      <h2 className="sr-only">Available rooms — {weekday}</h2>
      <div
        className="space-finder-timeline relative flex max-h-[75vh] overflow-auto rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
        tabIndex={0}
        role="region"
        aria-label="Available rooms"
      >
        <div
          className="space-finder-scale sticky left-0 z-30 shrink-0 bg-white/90 px-2 text-right text-sm text-gray-600 backdrop-blur-xl dark:bg-gray-900/90 dark:text-gray-400"
          aria-hidden="true"
        >
          <div className="space-finder-heading sticky top-0 z-20 m-0 flex items-center overflow-hidden border-r border-black/15 bg-white/90 px-2 text-sm font-normal shadow-md backdrop-blur-xl md:text-lg dark:border-gray-600 dark:bg-gray-900/90" />
          {times.map((time) => (
            <div className="space-finder-tick" key={time}>
              {time}
            </div>
          ))}
        </div>
        {matches.map(({ room, periods }) => {
          // Keep production's stable room colors when filtering or changing buildings.
          let hash = 0x811c9dc5
          for (const character of room) {
            hash ^= character.charCodeAt(0)
            hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24)
          }
          const color = colors[(hash >>> 0) % colors.length]
          return (
            <section
              className="space-finder-room relative shrink-0"
              key={room}
              aria-label={`Room ${room}`}
            >
              <h3 className="space-finder-heading sticky top-0 z-20 m-0 flex items-center overflow-hidden border-r border-black/15 bg-white/90 px-2 text-sm font-normal shadow-md backdrop-blur-xl md:text-lg dark:border-gray-600 dark:bg-gray-900/90">
                {room}
              </h3>
              <div className="space-finder-day relative border-r border-black/15 dark:border-gray-600">
                {periods.map(([start = '', end = '']) => {
                  const startMinute = toMinutes(start)
                  const endMinute = toMinutes(end)
                  const clippedStart = Math.max(480, startMinute)
                  const clippedEnd = Math.min(1320, endMinute)
                  if (clippedEnd <= clippedStart) return null
                  return (
                    <div
                      key={`${start}-${end}`}
                      className={`space-finder-event absolute z-10 overflow-hidden rounded p-3 text-sm text-gray-900 shadow-lg dark:text-white ${color}`}
                      style={{
                        top: (clippedStart - 480) * 1.6,
                        height: (clippedEnd - clippedStart) * 1.6 - 4,
                      }}
                      title={`Room ${room}: ${start}–${end}`}
                    >
                      <span className="sr-only">Room {room} available </span>
                      {start} – {end}
                    </div>
                  )
                })}
                {showNow && currentMinutes >= 480 && currentMinutes <= 1320 && (
                  <div
                    role="img"
                    className="space-finder-now pointer-events-none absolute inset-x-0 z-10 h-1 rounded bg-gray-600/70 shadow dark:bg-white/70"
                    style={{ top: (currentMinutes - 480) * 1.6 }}
                    aria-label={`Current time ${Math.floor(currentMinutes / 60)}:${String(currentMinutes % 60).padStart(2, '0')}`}
                  />
                )}
              </div>
            </section>
          )
        })}
        {!matches.length && <p className="p-4">No space found for these filters.</p>}
      </div>
    </section>
  )
}

export namespace SpaceTimeline {
  export interface Props {
    matches: { room: string; periods: string[][] }[]
    weekday: string
    currentMinutes: number
    showNow: boolean
  }
}

function toMinutes(time: string) {
  const [hours = 0, minutes = 0] = time.split(':').map(Number)
  return hours * 60 + minutes
}
