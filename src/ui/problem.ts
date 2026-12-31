import { createContext } from 'react'

/** Why a form cannot be sent, and at which of its fields one can change that */
export interface Problem {
  message: string
  field?: string
}

/** Of the form around. The form itself shows the message at its end, where the button is. */
export const FormProblem = createContext<Problem | null>(null)
