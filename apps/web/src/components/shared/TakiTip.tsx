import type { PropsWithChildren } from 'react'
import taki from '@/assets/takita/mascot/taki-daftar.png'
import { LinkButton } from './LinkButton'

export function TakiTip({
  children,
  title = 'Saran Taki',
  vertical = false,
}: PropsWithChildren<{ title?: string; vertical?: boolean }>) {
  return (
    <aside className={vertical ? 'taki-tip taki-tip-vertical' : 'taki-tip'}>
      <img src={taki} alt="" width={160} height={160} />
      <div>
        <h2 className="text-base">{title}</h2>
        <div className="mt-1 text-sm text-muted-ink">{children}</div>
      </div>
      {vertical && (
        <LinkButton to="/ai-agent" variant="secondary" className="mt-auto w-full">
          Tanya Taki
        </LinkButton>
      )}
    </aside>
  )
}
