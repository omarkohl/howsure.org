import { t } from '../i18n'
import { useState, useEffect, useRef } from 'react'
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Disclosure,
  DisclosureButton,
  DisclosurePanel,
} from '@headlessui/react'
import { ChevronDownIcon, XMarkIcon, LinkIcon } from '@heroicons/react/24/outline'
import { IconButton } from '../ui'
import { DIALOG_PLACE } from '../ui/looks'
import { FAQ_ENTRIES, type FaqEntry } from './faq'

interface HelpModalProps {
  isOpen: boolean
  onClose: () => void
  openFaqId?: string | null
  /** The questions to show; each tool brings its own. Defaults to the wager calculator's. */
  entries?: readonly FaqEntry[]
}

export default function HelpModal({
  isOpen,
  onClose,
  openFaqId,
  entries = FAQ_ENTRIES,
}: HelpModalProps) {
  const questionRefs = useRef<Partial<Record<string, HTMLButtonElement | null>>>({})
  const [copiedFaqId, setCopiedFaqId] = useState<string | null>(null)

  // Scroll to the requested question once the modal and its disclosures have rendered
  useEffect(() => {
    if (isOpen && openFaqId && questionRefs.current[openFaqId]) {
      const timer = setTimeout(() => {
        // (not every environment has it: jsdom does not)
        questionRefs.current[openFaqId]?.scrollIntoView?.({ behavior: 'smooth', block: 'center' })
      }, 100)
      return () => clearTimeout(timer)
    }
  }, [isOpen, openFaqId])

  // Clear copied state after a delay
  useEffect(() => {
    if (copiedFaqId) {
      const timer = setTimeout(() => setCopiedFaqId(null), 2000)
      return () => clearTimeout(timer)
    }
  }, [copiedFaqId])

  const handleCopyLink = async (faqId: string, e: React.MouseEvent) => {
    e.stopPropagation() // Prevent disclosure toggle
    const url = `${window.location.origin}${window.location.pathname}#faq=${faqId}`
    try {
      await navigator.clipboard.writeText(url)
      setCopiedFaqId(faqId)
    } catch (error) {
      console.error('Failed to copy FAQ link:', error)
    }
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className={DIALOG_PLACE}>
        <DialogPanel className="mx-auto max-h-full w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
          <div className="mb-4 flex items-start justify-between">
            <DialogTitle className="text-2xl font-bold text-gray-900">
              {t('Frequently Asked Questions')}
            </DialogTitle>
            <IconButton onClick={onClose} name={t('Close help dialog')}>
              <XMarkIcon className="h-6 w-6" aria-hidden="true" />
            </IconButton>
          </div>

          <div className="space-y-3">
            {entries.map(entry => (
              // keyed on whether it is the requested one, so a link arriving while the dialog is open expands it
              <Disclosure
                key={`${entry.id}:${openFaqId === entry.id}`}
                defaultOpen={openFaqId === entry.id}
              >
                {({ open }) => (
                  <>
                    <div className="group flex w-full items-center justify-between rounded-2xl bg-blue-50 text-left text-sm font-medium text-blue-900">
                      <DisclosureButton
                        ref={el => {
                          questionRefs.current[entry.id] = el
                        }}
                        className="flex flex-1 items-center justify-between rounded-2xl px-4 py-3 hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                      >
                        <span className="text-left">{t(entry.question)}</span>
                        <ChevronDownIcon
                          className={`h-5 w-5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
                        />
                      </DisclosureButton>
                      <button
                        type="button"
                        onClick={e => handleCopyLink(entry.id, e)}
                        className="mr-2 rounded p-1 text-blue-700 transition-colors hover:bg-blue-200 hover:text-blue-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                        aria-label={t('Copy link to this question')}
                        title={copiedFaqId === entry.id ? t('Copied!') : t('Copy link')}
                      >
                        <LinkIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <DisclosurePanel className="px-4 pt-3 pb-3 text-sm text-gray-700">
                      {entry.answer()}
                    </DisclosurePanel>
                  </>
                )}
              </Disclosure>
            ))}
          </div>
        </DialogPanel>
      </div>

      {/* Toast for copied confirmation */}
      {copiedFaqId && (
        <div className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-md bg-gray-900 px-4 py-2 text-sm text-white shadow-lg">
          {t('Link copied to clipboard')}
        </div>
      )}
    </Dialog>
  )
}
