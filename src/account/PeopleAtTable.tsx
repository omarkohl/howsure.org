import { t } from '../i18n'
import { QUESTION } from '../ui/seats'
import TableOf from '../ui/TableOf'
import { peopleOf, type Claim } from './claims'
import { faceOf } from './shownNumbers'

/** Who takes part, beside a form about their wager. Without numbers: nobody should be led by those of the others. */
export default function PeopleAtTable({
  claim,
  text = claim.text,
}: {
  claim: Claim
  /** What it is about, while the user changes it */
  text?: string
}) {
  return (
    <TableOf
      label={t('Who takes part')}
      seats={peopleOf(claim).map(person => ({
        ...{ id: String(person.id), name: person.name, isYou: person.isYou },
        ...faceOf(claim, person),
      }))}
    >
      <p className={QUESTION}>{text}</p>
    </TableOf>
  )
}
