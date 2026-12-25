import { useId, type ReactNode } from 'react'
import { isWager, type Claim } from './claims'
import { TABS, type TabName } from './claimViews'
import Tabs from './Tabs'
import { useFitsColumns } from './useMinWidth'

/** The parts of the page of a claim: as tabs, or all of them if there is room. */
export default function ClaimTabs({
  claim,
  view,
  onShow,
  content,
}: {
  claim: Claim
  view: TabName
  onShow: (view: TabName) => void
  content: Record<TabName, ReactNode>
}) {
  const names = {
    now: 'Now',
    log: isWager(claim) ? 'Rounds' : 'Log',
    chart: 'Chart',
    details: 'Details',
  }
  const area = (id: TabName) => <Area title={names[id]}>{content[id]}</Area>
  if (useFitsColumns()) {
    return (
      <div className="mt-6 grid grid-cols-2 gap-x-12">
        <div className="min-w-0 space-y-8">
          {area('now')}
          {area('details')}
        </div>
        <div className="min-w-0 space-y-8">
          {area('chart')}
          {area('log')}
        </div>
      </div>
    )
  }
  return (
    <Tabs
      label="Views"
      tabs={TABS.map(id => ({ id, name: names[id], content: content[id] }))}
      selected={view}
      onSelect={onShow}
    />
  )
}

/** A part of the page, where all of them fit. */
function Area({ title, children }: { title: string; children: ReactNode }) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="space-y-4">
      <h2 id={id} className="border-b border-gray-200 pb-2 text-sm font-semibold text-gray-900">
        {title}
      </h2>
      {children}
    </section>
  )
}
