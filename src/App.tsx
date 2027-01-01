import { hasKeyboard } from './ui/hasKeyboard'
import { t } from './i18n'
import { TextArea } from './ui'
import Split from './ui/Split'
import Toast from './ui/Toast'
import { useState, useEffect, useMemo } from 'react'
import ActionBar from './components/ActionBar'
import { UnitField } from './components/AmountField'
import ClaimInput from './components/ClaimInput'
import Fold from './components/Fold'
import ParticipantsList from './components/ParticipantsList'
import OutcomesList from './components/OutcomesList'
import PersonNumbers from './components/PersonNumbers'
import WagerTable from './components/WagerTable'
import Resolution from './components/Resolution'
import HelpModal from './components/HelpSection'
import { isFaqId, type FaqId } from './components/faq'
import ConfirmDialog from './components/ConfirmDialog'
import { calculateResults } from './domain/brier'
import type { CalculationResult, Wager } from './domain/wager'
import {
  decodeWagerFromHash,
  encodeWagerToHash,
  getShareableURL,
  getFaqIdFromURL,
  removeFaqFromURL,
} from './storage/urlHash'
import { fillMissingPredictions } from './domain/predictions'
import { freshWager } from './storage/freshWager'
import Why from './learn/Why'
import SaveNote from './account/SaveNote'

const HEADING = 'font-semibold text-gray-900'

function loadInitialWager(): { wager: Wager; isFromURL: boolean } {
  const fromURL = decodeWagerFromHash(window.location.hash)
  return fromURL ? { wager: fromURL, isFromURL: true } : { wager: freshWager(), isFromURL: false }
}

/**
 * "45–62% from elicitation", handed over in the history entry by the elicitation page,
 * with the first participant's numbers it belongs to. It describes those numbers only:
 * once they change it is not shown any more.
 */
function loadInitialProvenance(wager: Wager): { text: string; numbers: string } | null {
  const state = window.history.state as { provenance?: unknown } | null
  if (typeof state?.provenance !== 'string') return null
  return { text: state.provenance, numbers: firstParticipantNumbers(wager) }
}

const lacksNumbers = ({ participants, predictions }: Wager) =>
  participants.some(p => !predictions.some(n => n.participantId === p.id && n.touched))

function firstParticipantNumbers(wager: Wager): string {
  const first = wager.participants[0]
  return wager.predictions
    .filter(p => p.participantId === first?.id)
    .map(p => p.probability.toString())
    .join(',')
}

function loadInitialFaqId(): FaqId | null {
  const faqParam = getFaqIdFromURL(window.location.hash)
  return isFaqId(faqParam) ? faqParam : null
}

function App() {
  const [initial] = useState(loadInitialWager)
  const [initialFaqId] = useState(loadInitialFaqId)
  const shouldAutoFocusClaim = !initial.isFromURL

  const [wager, setWager] = useState<Wager>(initial.wager)
  // Details of a link say how to tell who was right, so they show at once. Decided once: a field must not
  // move while somebody types in it
  const [hadDetails] = useState(() => initial.wager.details !== '')
  const [provenance] = useState(() => loadInitialProvenance(initial.wager))
  const [provenanceGone, setProvenanceGone] = useState(false)
  // Somebody has no number in the link. Decided once too. Not for a wager that is still empty, as from the menu of an
  // account, and not for whoever brings their own number from "How sure are you?"
  const [isAskedForNumber, setIsAskedForNumber] = useState(
    () =>
      initial.isFromURL && initial.wager.claim !== '' && !provenance && lacksNumbers(initial.wager)
  )
  // It describes those numbers as handed over: the first edit retires it for good, even if
  // they are later typed back to the same values
  if (provenance && !provenanceGone && provenance.numbers !== firstParticipantNumbers(wager)) {
    setProvenanceGone(true)
  }
  // The provenance is for this visit only: take it out of the history entry once it is read
  useEffect(() => {
    if (provenance) window.history.replaceState(null, '', window.location.href)
  }, [provenance])
  const { claim, details, stakes, participants, outcomes, predictions, resolvedOutcomeId } = wager
  const updateWager = (patch: Partial<Wager>) => setWager(current => ({ ...current, ...patch }))

  const [isHelpOpen, setIsHelpOpen] = useState(initialFaqId !== null)
  const [openFaqId, setOpenFaqId] = useState<FaqId | null>(initialFaqId)
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Auto-sync state to URL with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      window.history.replaceState(null, '', encodeWagerToHash(wager))
    }, 400)

    return () => clearTimeout(timer)
  }, [wager])

  // Reflect the claim in the tab title so open tabs, history and bookmarks are identifiable
  useEffect(() => {
    const trimmedClaim = claim.trim()
    document.title = trimmedClaim
      ? t('{trimmedClaim} – Wager Calculator', { trimmedClaim })
      : t('Wager Calculator')
  }, [claim])

  // Calculate results when wager is resolved
  const calculationResults = useMemo<CalculationResult | null>(() => {
    if (!resolvedOutcomeId || participants.length === 0 || outcomes.length === 0) {
      return null
    }

    try {
      return calculateResults(participants, predictions, outcomes, resolvedOutcomeId, claim)
    } catch (error) {
      console.error('Error calculating results:', error)
      return null
    }
  }, [resolvedOutcomeId, participants, predictions, outcomes, claim])

  // Keep the prediction grid complete whenever participants or outcomes change
  useEffect(() => {
    const filled = fillMissingPredictions(predictions, participants, outcomes)
    if (filled !== predictions) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      updateWager({ predictions: filled })
    }
  }, [participants, outcomes, predictions])

  // Reset form to defaults
  const handleReset = () => {
    setIsResetConfirmOpen(true)
  }

  const confirmReset = () => {
    setWager(freshWager())
    setIsAskedForNumber(false)
    window.location.hash = ''
  }

  const openFaq = (faqId: FaqId | null) => {
    setOpenFaqId(faqId)
    setIsHelpOpen(true)
  }

  // Share wager: native share sheet on touch devices, clipboard elsewhere
  const handleShare = async () => {
    const url = getShareableURL(wager)
    // Make sure the address bar shows the same URL we are sharing
    window.history.replaceState(null, '', url)

    // On phones and tablets the share sheet (messenger apps etc.) beats the clipboard
    if (typeof navigator.share === 'function' && !hasKeyboard()) {
      try {
        await navigator.share({ title: claim.trim() || t('Wager Calculator'), url })
        return
      } catch (error) {
        // The user dismissed the share sheet
        if (error instanceof Error && error.name === 'AbortError') return
        console.error('Native share failed, falling back to clipboard:', error)
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setToastMessage(t('URL copied to clipboard'))
    } catch (error) {
      console.error('Failed to copy URL to clipboard:', error)
      setToastMessage(t('Could not copy automatically. Copy the URL from the address bar.'))
    }
  }

  const detailsField = (
    <TextArea
      label={t('Details')}
      optional
      value={details}
      onChange={details => updateWager({ details })}
    />
  )

  return (
    <>
      <Split
        table={
          // On a phone, it would only push the form down: nobody can choose people at it
          <div className="max-lg:hidden">
            <WagerTable wager={wager} result={calculationResults} />
          </div>
        }
        foot={
          <>
            {__ACCOUNTS__ && <SaveNote wager={wager} />}
            <ActionBar
              onOpenFaq={() => openFaq(null)}
              onReset={handleReset}
              onShare={handleShare}
            />
          </>
        }
      >
        {/* Its own color, as this is a tool beside the pages of an account, which have the same form */}
        <div className="-mx-4 -mt-5 rounded-t-[1.75rem] bg-blue-50 px-4 pt-5 pb-4 sm:-mx-7 sm:px-7 lg:-mt-7 lg:rounded-tr-none">
          <h1 tabIndex={-1} className="text-xl font-semibold text-gray-900 focus:outline-none">
            {t('Wager Calculator')}
          </h1>
          <p className="text-gray-700">
            {__ACCOUNTS__ ? t('Works without an account') : t('Betting is a tax on bullshit')}
          </p>
        </div>

        <div className="mt-6 space-y-7">
          <section>
            <h2 className={HEADING}>{t('What do you think will happen?')}</h2>
            <ClaimInput
              autoFocus={shouldAutoFocusClaim}
              value={claim}
              onChange={claim => updateWager({ claim })}
            />
            <Why lesson="question" text="What is a good question?" />
            {hadDetails && <div className="mt-4">{detailsField}</div>}
            <Fold
              summary={hadDetails ? t('Other outcomes') : t('Other outcomes, details')}
              isNeeded={
                (!hadDetails && details !== '') ||
                outcomes.length > 2 ||
                outcomes.some(o => o.touched)
              }
            >
              <fieldset>
                <legend className="mb-1 text-sm font-medium text-gray-900">{t('Outcomes')}</legend>
                <OutcomesList
                  outcomes={outcomes}
                  predictions={predictions}
                  onChange={outcomes => updateWager({ outcomes })}
                  onPredictionsChange={predictions => updateWager({ predictions })}
                />
              </fieldset>
              {!hadDetails && detailsField}
            </Fold>
          </section>

          <section>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
              <h2 className={HEADING}>{t('What is at stake?')}</h2>
              <Why lesson="why" text="Why a stake?" />
            </div>
            <UnitField stakes={stakes} onChange={stakes => updateWager({ stakes })} />
          </section>

          <section>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-x-4">
              <h2 className={HEADING}>{t('Who takes part')}</h2>
              <Why lesson="honest" text="Can I win more with another number?" />
            </div>
            {isAskedForNumber && resolvedOutcomeId === null && (
              <p className="mb-2 rounded-2xl bg-blue-50 px-4 py-3 text-gray-900">
                {t('Add your name and your number, then share the link with the others.')}
              </p>
            )}
            <ParticipantsList
              participants={participants}
              predictions={predictions}
              onChange={participants => updateWager({ participants })}
              onPredictionsChange={predictions => updateWager({ predictions })}
              stakes={stakes}
            >
              {(participant, index) => (
                <PersonNumbers
                  {...{ participant, outcomes, predictions }}
                  onChange={predictions => updateWager({ predictions })}
                  provenance={index === 0 && provenance && !provenanceGone ? provenance.text : null}
                />
              )}
            </ParticipantsList>
          </section>

          <section>
            <h2 className={`mb-2 ${HEADING}`}>{t('Resolution')}</h2>
            <Resolution
              outcomes={outcomes}
              participants={participants}
              predictions={predictions}
              stakes={stakes}
              claim={claim}
              resolvedOutcomeId={resolvedOutcomeId}
              calculationResults={calculationResults}
              onChange={resolvedOutcomeId => updateWager({ resolvedOutcomeId })}
              onOpenFaq={openFaq}
            />
          </section>
        </div>
      </Split>

      <HelpModal
        isOpen={isHelpOpen}
        onClose={() => {
          setIsHelpOpen(false)
          // Clear FAQ from URL when closing
          if (openFaqId) {
            setOpenFaqId(null)
            const cleanedHash = removeFaqFromURL(window.location.hash)
            window.history.replaceState(null, '', cleanedHash || window.location.pathname)
          }
        }}
        openFaqId={openFaqId}
      />

      <ConfirmDialog
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        onConfirm={confirmReset}
        title={t('Reset Form?')}
        message={t(
          'This will clear all your data and return the form to its default state. This action cannot be undone.'
        )}
        confirmLabel={t('Reset')}
      />

      <Toast text={toastMessage} onOver={() => setToastMessage(null)} />
    </>
  )
}

export default App
