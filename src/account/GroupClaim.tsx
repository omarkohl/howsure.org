import Link from '../Link'
import { navigate } from '../navigation'
import { pathFor } from '../routes'
import Chart from './Chart'
import ClaimFacts from './ClaimFacts'
import ClaimLog from './ClaimLog'
import ClaimNow from './ClaimNow'
import ClaimTabs from './ClaimTabs'
import { TABS, WIDTH } from './claimViews'
import { hashOfAgain, isWager, resultInWords, type Claim } from './claims'
import KindBadge from './KindBadge'
import { CopyNote, type Copy } from './notes'
import ProposalBadge from './ProposalBadge'
import { proposalOf, stateOf } from './proposals'
import ResultProposal from './ResultProposal'
import { logsSeen } from './sharing'
import { useShortcuts } from './shortcuts'
import { Button } from '../ui'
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
  const { view, show } = useHashView(TABS)
  useWhenVisible(onLook)
  const isOfWager = isWager(claim)
  const proposal = proposalOf(claim) // the only kind that a group sees
  const again = () => navigate(pathFor('new', import.meta.env.BASE_URL) + hashOfAgain(claim))
  const againName = claim.result ? 'Predict again' : 'Predict this too'
  useShortcuts([{ keys: 'a', label: againName, run: again }])
  return (
    <div className="flex flex-1 flex-col">
      <div className={`mx-auto w-full flex-1 px-4 py-4 ${WIDTH}`}>
        <h1
          tabIndex={-1}
          className="text-lg font-bold wrap-anywhere text-gray-900 focus:outline-none lg:text-2xl"
        >
          {claim.text}
        </h1>
        <p className="mt-1 text-xs text-gray-600">
          <KindBadge isWager={isOfWager}>
            {claim.result ? 'Finished' : 'Open'} {isOfWager ? 'wager' : 'prediction'}
            {claim.result && `: ${resultInWords(claim.outcomes, claim.result)}`}
          </KindBadge>{' '}
          {proposal && <ProposalBadge state={stateOf(claim, proposal)} />}
        </p>
        {isOfWager && (
          <p className="mt-2 text-sm wrap-anywhere text-gray-900">
            You see this wager in <GroupLinks groups={claim.groups} />. You take no part in it, so
            you can only read it.
          </p>
        )}
        {logsSeen(claim).map(({ person, groups }) => (
          <p key={person.id} className="mt-2 text-sm wrap-anywhere text-gray-900">
            {person.name} shares {isOfWager ? 'all numbers for it' : 'this'} with{' '}
            <GroupLinks groups={groups} />.{!isOfWager && ' You can only read it.'}
          </p>
        ))}
        <CopyNote {...copy} />
        <ClaimTabs
          claim={claim}
          view={view}
          onShow={show}
          content={{
            now: (
              <ClaimNow claim={claim}>
                {proposal && (
                  <ResultProposal
                    claim={claim}
                    proposal={proposal}
                    canAct={false}
                    onAsk={() => {}}
                  />
                )}
              </ClaimNow>
            ),
            log: <ClaimLog claim={claim} />,
            chart: <Chart claim={claim} />,
            details: <ClaimFacts claim={claim} />,
          }}
        />
      </div>
      <div className="sticky bottom-0 border-t border-gray-200 bg-white">
        <div className={`mx-auto p-4 ${WIDTH} lg:[&_button]:w-auto`}>
          <Button wide onClick={again}>
            {againName}
          </Button>
        </div>
      </div>
    </div>
  )
}

function GroupLinks({ groups }: { groups: Claim['groups'] }) {
  return groups.map(({ id, name }, i) => (
    <span key={id}>
      {i > 0 && (i === groups.length - 1 ? ' and ' : ', ')}
      <Link to="groups" suffix={`/${id}`}>
        {name}
      </Link>
    </span>
  ))
}
