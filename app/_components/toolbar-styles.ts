import { cn } from '#/lib/utils'

export const toolbarButtonClassName = cn([
  'group relative flex items-center justify-center transition-[background-color,box-shadow,color,transform] duration-200 ease-in-out',
  'p-2.5 outline-transparent focus-visible:outline-1 focus-visible:outline-black focus-visible:dark:outline-white',
  'bg-white/70 text-gray-600 shadow-md [backdrop-filter:blur(20px)_saturate(180%)] [-webkit-backdrop-filter:blur(20px)_saturate(180%)] hover:bg-gray-100 active:bg-gray-100 active:shadow-none',
  'dark:bg-gray-700/80 dark:text-gray-100 dark:hover:bg-gray-600/80 dark:active:bg-gray-900/80',
])

export const toolbarGroupClassName =
  'fixed right-0 bottom-24 z-30 overflow-hidden rounded-panel shadow-md transition-[box-shadow,transform] duration-150 [&>*]:shadow-none [&>*:first-child]:rounded-t-panel [&>*:last-child]:rounded-b-panel'
