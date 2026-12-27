import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import type { ReactNode } from 'react'

/** The parts of a page, one at a time */
export default function Tabs<T extends string>({
  label,
  tabs,
  selected,
  onSelect,
}: {
  label: string
  tabs: { id: T; name: string; content: ReactNode }[]
  selected: T
  onSelect: (id: T) => void
}) {
  return (
    <TabGroup
      selectedIndex={tabs.findIndex(t => t.id === selected)}
      onChange={i => onSelect(tabs[i].id)}
    >
      <TabList aria-label={label} className="mt-4 flex gap-1 rounded-2xl bg-gray-100 p-1">
        {tabs.map(({ id, name }) => (
          <Tab
            key={id}
            className="min-h-11 flex-1 rounded-xl text-sm font-medium text-gray-900 hover:bg-white/60 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[selected]:bg-gray-900 data-[selected]:text-white"
          >
            {name}
          </Tab>
        ))}
      </TabList>
      <TabPanels className="py-4">
        {tabs.map(({ id, content }) => (
          <TabPanel
            key={id}
            className="space-y-4 rounded-md focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500"
          >
            {content}
          </TabPanel>
        ))}
      </TabPanels>
    </TabGroup>
  )
}
