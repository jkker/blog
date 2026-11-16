import { Copyright, Heart } from 'lucide-react'

import { Link } from '#/components/Link'
import { cn } from '#/lib/utils'
import { author, yearStarted } from '#/site.config'

const footerClassName =
  'm-auto w-full shrink-0 p-6 text-center font-sans text-sm leading-6 text-gray-600 dark:text-gray-100'

const footerGridStyle = {
  gridTemplateColumns: '1fr 16px 1fr',
} satisfies React.CSSProperties

const acknowledgementLegalInformationPath = '/acknowledgement-legal-information'
const currentYear = new Date().getFullYear()

const legalLinkClassName =
  'relative border-b-[0.1rem] bg-[linear-gradient(90.68deg,#43cbff_0.26%,#e5337e_102.37%)] bg-size-[0_0.1rem] bg-position-[50%_100%] bg-no-repeat opacity-100 transition-[background-position,background-size] duration-300 hover:border-b-transparent hover:bg-size-[100%_0.1rem] hover:bg-position-[0_100%] focus:border-b-transparent focus:bg-size-[100%_0.1rem] focus:bg-position-[0_100%] dark:border-gray-500/80'

export function SiteFooter({ className, ...properties }: SiteFooter.Props) {
  return (
    <footer {...properties} className={cn(footerClassName, className)}>
      <div className="grid w-full gap-2" style={footerGridStyle}>
        <div className="flex items-center justify-center place-self-end">
          <Copyright className="mr-0.5" size={16} />
          {yearStarted}-{currentYear}
        </div>
        <div className="mt-0.5 flex items-center justify-center">
          <Heart className="animate-pulse" size={16} />
        </div>
        <div className="place-self-start">{author}</div>
      </div>
      <Link href={acknowledgementLegalInformationPath} className={legalLinkClassName}>
        Acknowledgement / Legal Information
      </Link>
    </footer>
  )
}

export namespace SiteFooter {
  export interface Props extends React.ComponentProps<'footer'> {}
}
