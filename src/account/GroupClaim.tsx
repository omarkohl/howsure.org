import Trans from '../i18n/Trans'
import { t } from '../i18n'
import Link from '../Link'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import ClaimFacts from './ClaimFacts'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import Folds from './Folds'
import { PARTS } from './claimViews'
import { hashOfAgain, isWager, kindInWords, resultInWords, type Claim } from './claims'
import KindBadge from './KindBadge'
import { CopyNote, type Copy } from './notes'
import ProposalCard from './ProposalCard'
import ProposalBadge from './ProposalBadge'
import { proposalOf, stateOf } from './proposals'
import { logsSeen } from './sharing'
import { useShortcuts } from './shortcuts'
import { Button } from '../ui'
import Split from '../ui/Split'
import WagerTable from './WagerTable'
import { useHashView } from './useHashView'
import { useWhenVisible } from './useWhenVisible'

/** A claim that the user sees only because somebody shares it with a group. They can read it. */
export default function GroupClaim({
  claim,
  copy,
  onLook,
}: {
  claim: Claim
  copy: Copy
  /** Loads the present state, without the user */
  onLook: () => void
}) {
  const { view, show } = useHashView(PARTS)
  useWhenVisible(onLook)
  const isOfWager = isWager(claim)
  const proposal = proposalOf(claim) // the only kind that a group sees
  const again = () => navigate(pathFor('new', import.meta.env.BASE_URL) + hashOfAgain(claim))
  const againName = claim.result ? t('Predict again') : t('Predict this too')
  useShortcuts([{ keys: 'a', label: againName, run: again }])
  return (
    <Split
      table={<WagerTable claim={claim} />}
      foot={
        <Button wide onClick={again}>
          {againName}
        </Button>
      }
    >
      <h1
        tabIndex={-1}
        className="text-2xl font-semibold wrap-anywhere text-gray-900 focus:outline-none lg:text-3xl"
      >
        {claim.text}
      </h1>
      <p className="mt-1 text-xs text-gray-600">
        <KindBadge isWager={isOfWager}>
          {kindInWords(claim)}
          {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
        </KindBadge>{' '}
        {proposal && <ProposalBadge state={stateOf(claim, proposal)} />}
      </p>
      {isOfWager && (
        <p className="mt-2 text-sm wrap-anywhere text-gray-900">
          <Trans
            text="You see this wager in {groups}. You take no part in it, so you can only read it."
            groups={<GroupLinks groups={claim.groups} />}
          />
        </p>
      )}
      {logsSeen(claim).map(({ person, groups }) => (
        <p key={person.id} className="mt-2 text-sm wrap-anywhere text-gray-900">
          <Trans
            text={
              isOfWager
                ? '{name} shares all numbers for it with {groups}.'
                : '{name} shares this with {groups}. You can only read it.'
            }
            name={person.name}
            groups={<GroupLinks groups={groups} />}
          />
        </p>
      ))}
      <CopyNote {...copy} />
      <Folds
        view={view}
        onShow={show}
        content={{
          now: (
            <ClaimNow claim={claim}>
              {proposal && <ProposalCard claim={claim} proposal={proposal} />}
            </ClaimNow>
          ),
          log: <ClaimLog claim={claim} />,
          details: <ClaimFacts claim={claim} />,
        }}
      />
    </Split>
  )
}

function GroupLinks({ groups }: { groups: Claim['groups'] }) {
  return groups.map(({ id, name }, i) => (
    <span key={id}>
      {i > 0 && (i === groups.length - 1 ? ` ${t('and')} ` : ', ')}
      <Link to="groups" suffix={`/${id}`}>
        {name}
      </Link>
    </span>
  ))
}
