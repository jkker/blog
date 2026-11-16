import { cn } from '#/lib/utils'

export const navButtonClassName = cn(
  'group relative flex items-center rounded-control p-2 px-3 text-sm transition-[background-color] duration-200 ease-in-out',
  'outline-transparent focus-visible:outline-1 focus-visible:outline-black focus-visible:dark:outline-white',
  'text-current hover:bg-gray-500/10 active:bg-gray-500/20',
)
