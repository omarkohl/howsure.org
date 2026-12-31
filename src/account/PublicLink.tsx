import { useId, useState } from 'react'
import ConfirmDialog from '../components/ConfirmDialog'
import { t } from '../i18n'
import { Button } from '../ui'
import { formatTime, hasOthers, type Claim } from './claims'
import InviteLink from './InviteLink'

export type LinkChange = 'renew' | 'end'

/** The link for everybody, on the page of the claim, for all who take part */
export default function PublicLink({
  claim,
  isCopy,
  onMake,
  onChange,
}: {
  claim: Claim
  isCopy: boolean
  /** Opens the form */
  onMake: () => void
  onChange: (change: LinkChange) => void
}) {
  const titleId = useId()
  const [asked, setAsked] = useState<LinkChange | null>(null)
  // Its text stays while it fades out
  const [last, setLast] = useState<LinkChange>('renew')
  if (asked && asked !== last) setLast(asked)
  const { link, may } = claim
  const asks = hasOthers(claim)
  return (
    <section aria-labelledby={titleId} className="space-y-3 text-sm text-gray-900">
      <h2 id={titleId} className="font-semibold">
        {t('Public link')}
      </h2>
      {link ? (
        <>
          <p>
            {link.notes
              ? t('Since {time}, anybody with this link can read it, with the notes.', {
                  time: formatTime(link.createdAt),
                })
              : t('Since {time}, anybody with this link can read it, without the notes.', {
                  time: formatTime(link.createdAt),
                })}{' '}
            {t('It ends if somebody else with an account comes to take part.')}
          </p>
          <InviteLink
            key={link.token}
            label={t('everybody')}
            token={link.token}
            to="public"
            isForMany
          />
          {!isCopy && (
            <div className="flex flex-wrap gap-x-4">
              <Button look="quiet" onClick={() => setAsked('renew')}>
                {t('Replace the link')}
              </Button>
              <Button look="quiet" onClick={() => setAsked('end')}>
                {t('End the link')}
              </Button>
              {may.proposeLink && (
                <Button look="quiet" onClick={onMake}>
                  {link.notes ? t('Hide the notes') : t('Show the notes')}
                </Button>
              )}
            </div>
          )}
        </>
      ) : (
        <p>{t('None. With one, people without an account can read this.')}</p>
      )}
      {!link && may.proposeLink && <Button onClick={onMake}>{t('Make a public link')}</Button>}
      {!link && claim.waiting && (
        <p className="text-gray-700">{t('There can be one once the wager has started.')}</p>
      )}
      <ConfirmDialog
        isOpen={asked !== null}
        onClose={() => setAsked(null)}
        onConfirm={() => asked && onChange(asked)}
        title={last === 'renew' ? t('Replace the link?') : t('End the link?')}
        message={[
          last === 'renew'
            ? t('The old link stops working for everybody who has it. You get a new one to send.')
            : t('The link stops working for everybody who has it.'),
          last === 'end' && asks && t('For a new one, all have to agree again.'),
        ]
          .filter(Boolean)
          .join(' ')}
        confirmLabel={last === 'renew' ? t('Replace') : t('End it')}
      />
    </section>
  )
}
