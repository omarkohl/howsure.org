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
      <TabList aria-label={label} className="mt-2 flex border-b border-gray-200">
        {tabs.map(({ id, name }) => (
          <Tab
            key={id}
            className="min-h-11 flex-1 border-b-2 border-transparent text-sm text-gray-600 focus:outline-none data-[focus]:ring-2 data-[focus]:ring-blue-500 data-[selected]:border-blue-600 data-[selected]:font-semibold data-[selected]:text-gray-900"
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
