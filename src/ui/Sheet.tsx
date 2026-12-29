import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import type { ReactNode } from 'react'
import { t } from '../i18n'
import { Button } from '.'
import { DIALOG_PLACE } from './looks'

/** For something small beside the page, such as help or a choice. */
export default function Sheet({
  title,
  isOpen,
  closeLabel = t('Close'),
  onClose,
  children,
}: {
  title: string
  isOpen: boolean
  closeLabel?: string
  onClose: () => void
  children: ReactNode
}) {
  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className={DIALOG_PLACE}>
        <DialogPanel className="flex max-h-full w-full max-w-lg flex-col gap-3 rounded-3xl bg-white p-5 shadow-xl sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <DialogTitle className="text-xl font-semibold wrap-anywhere text-gray-900">
              {title}
            </DialogTitle>
            <div className="-mt-2 shrink-0">
              <Button look="quiet" onClick={onClose}>
                {closeLabel}
              </Button>
            </div>
          </div>
          {children}
        </DialogPanel>
      </div>
    </Dialog>
  )
}
