import { t } from '../i18n'
import type { ReactNode } from 'react'
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import { Button } from '../ui'
import { DIALOG_PLACE } from '../ui/looks'

interface ConfirmDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  /** Below the message */
  children?: ReactNode
  /** Not something that the user could regret: without the signs of a danger */
  isHarmless?: boolean
}

export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = t('Confirm'),
  cancelLabel = t('Cancel'),
  children,
  isHarmless = false,
}: ConfirmDialogProps) {
  const handleConfirm = () => {
    onConfirm()
    onClose()
  }

  return (
    <Dialog open={isOpen} onClose={onClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/40" aria-hidden="true" />
      <div className={DIALOG_PLACE}>
        <DialogPanel className="mx-auto max-h-full max-w-md overflow-y-auto rounded-3xl bg-white p-6 shadow-xl">
          <div className="flex items-start gap-4">
            {!isHarmless && (
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-red-100">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <DialogTitle className="text-lg font-semibold wrap-anywhere text-gray-900">
                {title}
              </DialogTitle>
              <p className="mt-2 text-sm wrap-anywhere text-gray-600">{message}</p>
              {children && <div className="mt-3">{children}</div>}
              <div className="mt-6 flex justify-end gap-3">
                <Button onClick={onClose}>{cancelLabel}</Button>
                <Button look={isHarmless ? 'primary' : 'danger'} onClick={handleConfirm}>
                  {confirmLabel}
                </Button>
              </div>
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}
