import { useContext } from 'react'
import { FormProblem } from './problem'

/** The message again, beside the field. Without `role="alert"`: the one at the end is read out. */
export default function FieldError({ at }: { at: string }) {
  const problem = useContext(FormProblem)
  if (problem?.field !== at) return null
  return <p className="w-full text-sm text-red-700">{problem.message}</p>
}
