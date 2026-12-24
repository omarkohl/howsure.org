/** From server/openapi.yaml, written by `make api-types`. Do not edit. */
export const API_VERSION = '7'
export interface paths {
  '/health': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** For the container check */
    get: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The server and its database work */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              /** @constant */
              status: 'ok'
            }
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/login': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Send a mail with a code and a link
     * @description The answer is the same whether or not the address has an account. At most 3 mails per hour
     *     for one address and 20 for one client; at most 50 per day for one client, 500 in total.
     */
    post: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            email: string
          }
        }
      }
      responses: {
        /** @description The mail is on its way */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['MailSent']
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/login/lookup': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Whose login a link is
     * @description For the page of the link, before the user logs in. It does not use up the link.
     */
    post: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            token: string
          }
        }
      }
      responses: {
        /** @description The link works */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              email: string
            }
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/login/confirm': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Log in with the code or the link
     * @description Both work once, within 15 minutes. A code can be tried 5 times. The first login creates the
     *     account. The answer sets the cookie of the session.
     */
    post: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': components['schemas']['LoginConfirmation']
        }
      }
      responses: {
        /** @description Logged in */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Me']
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/logout': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /** Log out on this device, or on all */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            all?: boolean
          }
        }
      }
      responses: {
        /** @description Logged out */
        204: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** The own account */
    get: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The account */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Me']
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    /** Choose or change the names, or turn reminders on and off */
    patch: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            username?: string
            /** @description At most 50 characters. An empty one takes the name away. */
            displayName?: string
            remindResult?: boolean
          }
        }
      }
      responses: {
        /** @description The changed account */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Me']
          }
        }
        default: components['responses']['Error']
      }
    }
    trace?: never
  }
  '/me/email': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Send a code to a new address
     * @description The answer is the same if the address has an account already: only the mail says so. The limits
     *     are those of `POST /login`.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            email: string
          }
        }
      }
      responses: {
        /** @description The mail is on its way */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['MailSent']
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/email/confirm': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Change the address with the code
     * @description The old address gets a notice, and all mails that were sent to it stop working. The user stays
     *     logged in on all devices.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': components['schemas']['MailedCode']
        }
      }
      responses: {
        /** @description The changed account */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Me']
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/deletion': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Send a code to delete the account
     * @description The limits are those of `POST /login`.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The mail is on its way */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['MailSent']
          }
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/deletion/confirm': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Delete the account with the code
     * @description Everything goes at once, also wagers with guests. The user is logged out everywhere.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': components['schemas']['MailedCode']
        }
      }
      responses: {
        /** @description Deleted */
        204: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/export': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** Everything that the server holds about the user, for a person to read */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The account and all claims in which the user takes part */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Export']
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/reminders/off': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Turn reminders off with the link in one of them
     * @description Without a login, as the mail may be read on another device. The link works for 90 days, also
     *     more than once, and turns nothing on.
     */
    post: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            token: string
          }
        }
      }
      responses: {
        /** @description No more reminders for the person who got the mail */
        204: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/tasks': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** What waits for the user */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description One list for each kind of task; later versions add more of them */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Tasks']
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/claims': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The claims in which the user takes part, the newest first */
    get: {
      parameters: {
        query: {
          /** @description A wager has at least one round, a prediction has none */
          kind: 'predictions' | 'wagers'
        }
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The list */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              claims: components['schemas']['ClaimSummary'][]
            }
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    /** Save a claim with the own numbers */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['Key']
            waited?: components['schemas']['Waited']
            text: components['schemas']['ClaimText']
            details?: components['schemas']['Details']
            expectedOn?: components['schemas']['ExpectedOn']
            outcomes: components['schemas']['Label'][]
            probabilities: components['schemas']['Probabilities']
            note?: components['schemas']['Note']
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/claims/{id}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
      }
      cookie?: never
    }
    /**
     * One claim
     * @description Somebody else's claim gets the same answer as one that does not exist, here and in all other
     *     requests: 404.
     */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    /** Delete the claim and everything in it */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description Deleted */
        204: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    /**
     * Edit the claim
     * @description What is left out stays as it is.
     */
    patch: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version?: components['schemas']['Version']
            waited?: components['schemas']['Waited']
            text?: components['schemas']['ClaimText']
            details?: components['schemas']['Details']
            expectedOn?: components['schemas']['ExpectedOn']
            /**
             * @description All outcomes after the change: first those that stay, with their id and in the
             *     same order as before, then new ones without an id. Outcomes can be added or
             *     removed only while there is one entry and no round (`may.changeOutcomes`).
             */
            outcomes?: {
              id?: number
              label: components['schemas']['Label']
            }[]
            /**
             * @description Required if outcomes were added or removed, else not allowed: replaces the only
             *     entry, and counts from now on.
             */
            entry?: components['schemas']['Numbers']
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    trace?: never
  }
  '/claims/{id}/entries': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
      }
      cookie?: never
    }
    get?: never
    put?: never
    /** Add new numbers of the user */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version?: components['schemas']['Version']
            waited?: components['schemas']['Waited']
            probabilities: components['schemas']['Probabilities']
            note?: components['schemas']['Note']
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/claims/{id}/entries/{entry}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        entry: number
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /** Delete an own entry, except the only one and those of a round */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          entry: number
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/claims/{id}/rounds': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
      }
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Make a wager of a prediction
     * @description With guests, who have no account: the user enters everything, so nothing is hidden and the
     *     round counts at once.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version?: components['schemas']['Version']
            waited?: components['schemas']['Waited']
            stakes: components['schemas']['Stakes']
            own: components['schemas']['Bet']
            guests: components['schemas']['Guest'][]
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/wagers': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Save a wager of the calculator, all of it or nothing
     * @description The same as a claim with a round, but without a private entry before it, and with the people in
     *     the order of the calculator: it decides who gets the rest of a payout.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['Key']
            waited?: components['schemas']['Waited']
            text: components['schemas']['ClaimText']
            details?: components['schemas']['Details']
            expectedOn?: components['schemas']['ExpectedOn']
            outcomes: components['schemas']['Label'][]
            stakes: components['schemas']['Stakes']
            participants: components['schemas']['Better'][]
            /**
             * @description If it was known already. It counts for the bet, but gives the user no score, as
             *     nobody saw the numbers before it.
             */
            result?: {
              /** @description Its position in the list */
              outcome: number
              knownOn: components['schemas']['KnownOn']
            }
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/claims/{id}/result': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
      }
      cookie?: never
    }
    get?: never
    /** Say what happened, also instead of an earlier result */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version?: components['schemas']['Version']
            waited?: components['schemas']['Waited']
            /** @description The id of the outcome, or null for "no valid result" */
            outcome: number | null
            knownOn: components['schemas']['KnownOn']
            /**
             * @description For a day that is over: its end in the time zone of the user. Left out if the
             *     result became known today; then it is the moment at which the user said so.
             */
            knownAt?: components['schemas']['Time']
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    post?: never
    /** Open the claim again */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/offline': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** What the browser keeps for the time without a connection */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /**
         * @description The answers to `/claims` for both kinds and to `/tasks`, and all claims without a result, so
         *     that the user can change them without having opened them before
         */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Offline']
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/me/stats': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The finished claims of the user, from which the page makes the statistics */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description Those whose result was known first come first */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Stats']
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
}
export type webhooks = Record<string, never>
export interface components {
  schemas: {
    MailSent: {
      /** @description The code from the mail works only together with this id */
      confirmation: string
    }
    MailedCode: {
      confirmation: string
      code: string
    }
    /** @description The code with its id, or the token from the link */
    LoginConfirmation:
      | components['schemas']['MailedCode']
      | {
          token: string
        }
    Me: {
      /** @description Tells accounts apart, also without a username. It is no secret and gives no rights. */
      key: string
      /** @description Null until it is chosen, after the first login */
      username: string | null
      /** @description Shown instead of the username. Several people can have the same one. */
      displayName: string | null
      email: string
      /** @description Wants a mail when the day of an expected result has come */
      remindResult: boolean
    }
    /** Format: date-time */
    Moment: string
    /** Format: date-time */
    MomentOrNull: string | null
    /**
     * @description Amounts are in whole units of the stakes and probabilities in percent, not in hundredths as
     *     elsewhere. People and outcomes have their names instead of ids.
     */
    Export: {
      account: {
        key: string
        username: string | null
        displayName: string | null
        email: string
        remindResult: boolean
        createdAt: components['schemas']['Moment']
        /** @description One for each device that is logged in */
        sessions: {
          lastSeenAt: components['schemas']['Moment']
        }[]
        /** @description The codes that were sent in the last day */
        mails: {
          /** @enum {unknown} */
          purpose: 'login' | 'email' | 'delete'
          email: string
          sentAt: components['schemas']['Moment']
          /**
           * Format: date-time
           * @description Null if it was not used
           */
          usedAt: string | null
        }[]
        /** @description The mails about expected results in the last 90 days */
        reminders: {
          /** Format: date */
          expectedOn: string
          sentAt: components['schemas']['Moment']
        }[]
      }
      claims: components['schemas']['ExportedClaim'][]
    }
    ExportedClaim: {
      id: string
      text: string
      details: string
      createdAt: components['schemas']['Moment']
      editedAt: components['schemas']['MomentOrNull']
      editedMadeAt: components['schemas']['MomentOrNull']
      /** Format: date */
      expectedOn: string | null
      outcomes: string[]
      participants: {
        /** @enum {unknown} */
        kind: 'you' | 'guest' | 'account' | 'deleted'
        name: string | null
      }[]
      entries: {
        participant: string | null
        round: number | null
        createdAt: components['schemas']['Moment']
        madeAt: components['schemas']['MomentOrNull']
        /** @description Percent for each outcome */
        probabilities: {
          [key: string]: number
        }
        note: string
      }[]
      stakes: string | null
      rounds: {
        number: number
        createdAt: components['schemas']['Moment']
        participants: {
          name: string | null
          maxBet: number
          brier: number | null
          payout: number | null
        }[]
      }[]
      result: null | {
        /** @description Null for "no valid result" */
        outcome: string | null
        /** Format: date */
        knownOn: string
        knownAt: components['schemas']['Moment']
        setAt: components['schemas']['Moment']
        madeAt: components['schemas']['MomentOrNull']
      }
      /** @description The own Brier score over time */
      score: number | null
      settlements: {
        from: string | null
        to: string | null
        amount: number
      }[]
    }
    /**
     * @description A random text, made once for each thing to save. A second request with it gets the claim that
     *     the first one has made, as it is now: the answer may have been lost. Without it, each request
     *     makes a claim.
     */
    Key: string
    /**
     * @description A random text, made once for each change of a claim. A second request with it changes nothing and
     *     gets the claim as it is now: the answer to the first one may have been lost.
     */
    ChangeKey: string
    /**
     * @description Raised by each change of the claim. In a request, it is the version that the user has seen: if
     *     the claim has another one by now, nothing is changed (`conflict`). Without it, the change is made
     *     in any case.
     */
    Version: number
    /**
     * @description How many seconds ago the user made this, if it had to wait in the browser for a connection. The
     *     moment that follows from it (`madeAt`) is the one that counts. Nobody can check it, so people should
     *     see it together with the time at which the server got it.
     */
    Waited: number
    /**
     * @description When the user made it, as the browser says, if it had to wait for a connection: then this time
     *     counts, not that of the server. Null if it came at once.
     */
    MadeAt: components['schemas']['Time'] | null
    /**
     * @description Not only spaces. The server stores it as it is, because the text decides who gets the rest of
     *     a payout. The forms of the browser remove spaces around it before sending.
     */
    ClaimText: string
    Details: string
    Note: string
    /** @description Different for each outcome of a claim */
    Label: string
    /**
     * Format: date
     * @description The day on which the result is expected
     */
    ExpectedOn: string | null
    /** @description Seconds since 1970 */
    Time: number
    /**
     * Format: date
     * @description The day on which the result became known, as the user picked it
     */
    KnownOn: string
    Result: {
      /** @description The id of the outcome that happened, or null for "no valid result" */
      outcome: number | null
      knownOn: components['schemas']['KnownOn']
      /** @description Numbers entered from then on do not count */
      knownAt: components['schemas']['Time']
      /** @description When the server got the result */
      setAt: components['schemas']['Time']
      madeAt: components['schemas']['MadeAt']
    }
    /** @description Brier score: 0 is perfect, 2 the worst. Each number counts for as long as the user kept it. */
    Score: number
    Stats: {
      claims: components['schemas']['FinishedClaim'][]
    }
    /** @description A claim with a valid result */
    FinishedClaim: {
      id: string
      text: components['schemas']['ClaimText']
      /** @description The position of the outcome that happened, from 0 */
      outcome: number
      knownOn: components['schemas']['KnownOn']
      knownAt: components['schemas']['Time']
      /** @description Null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      /** @description What the user has won or lost, in hundredths of the unit; null for a prediction */
      payout: number | null
      /** @description Null if the result was known before the first number */
      score: components['schemas']['Score'] | null
      /**
       * @description All that the user has said, in the order of time. Each one is valid until the next one, the last
       *     one until the result was known
       */
      numbers: {
        from: components['schemas']['Time']
        probabilities: components['schemas']['Probabilities']
      }[]
    }
    /** @description In hundredths of a percent, in the order of the outcomes. Their sum is 10000. */
    Probabilities: number[]
    Numbers: {
      probabilities: components['schemas']['Probabilities']
      note?: components['schemas']['Note']
    }
    /** @description What people bet, an id of the list in src/domain/stakes.ts */
    Stakes: string
    /**
     * @description What a person can lose at most, in hundredths of the unit. The lowest one in a round counts for
     *     everybody.
     */
    MaxBet: number
    Bet: {
      probabilities: components['schemas']['Probabilities']
      note?: components['schemas']['Note']
      maxBet: components['schemas']['MaxBet']
    }
    Guest: {
      /**
       * @description Different for each guest, and neither "you" nor the username. The server joins spaces and
       *     removes invisible characters.
       */
      name: string
      probabilities: components['schemas']['Probabilities']
      note?: components['schemas']['Note']
      maxBet: components['schemas']['MaxBet']
    }
    Better: {
      /** @description As for a guest; null for the user, exactly once */
      name: string | null
      probabilities: components['schemas']['Probabilities']
      note?: components['schemas']['Note']
      maxBet: components['schemas']['MaxBet']
    }
    Outcome: {
      id: number
      label: components['schemas']['Label']
    }
    Offline: {
      open: components['schemas']['Claim'][]
      predictions: components['schemas']['ClaimSummary'][]
      wagers: components['schemas']['ClaimSummary'][]
      tasks: components['schemas']['Tasks']
    }
    Tasks: {
      /**
       * @description Open claims whose result is expected, the soonest first: all of today and before, and the
       *     next few. The server does not know the time zone, so the page decides which ones are due.
       */
      results: components['schemas']['ClaimSummary'][]
      /** @description The other open claims for which the user has entered numbers last, the latest first. Only a few. */
      latest: components['schemas']['ClaimSummary'][]
      /** @description False for a new account */
      hasClaims: boolean
    }
    ClaimSummary: {
      id: string
      text: components['schemas']['ClaimText']
      expectedOn: components['schemas']['ExpectedOn']
      outcomes: components['schemas']['Outcome'][]
      /** @description The names of the other people, null for a deleted account */
      others: (string | null)[]
      /** @description The last numbers of the user; in a wager, those of the bet */
      probabilities: components['schemas']['Probabilities']
      /** @description When the user entered them */
      updatedAt: components['schemas']['Time']
      result: components['schemas']['Result'] | null
      /** @description Null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      /** @description What the user wins or loses, in hundredths of the unit; null without a bet or a valid result */
      payout: number | null
      /** @description As in the claim; null also while it is open */
      score: components['schemas']['Score'] | null
    }
    Claim: {
      id: string
      version: components['schemas']['Version']
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      expectedOn: components['schemas']['ExpectedOn']
      createdAt: components['schemas']['Time']
      /** @description When text, details, date or outcomes were changed for the last time; null for never */
      editedAt: components['schemas']['Time'] | null
      editedMadeAt: components['schemas']['MadeAt']
      /** @description The same for all rounds; null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      outcomes: components['schemas']['Outcome'][]
      participants: components['schemas']['Participant'][]
      /** @description The oldest first */
      entries: components['schemas']['Entry'][]
      /** @description The first one first; none for a prediction */
      rounds: components['schemas']['Round'][]
      result: components['schemas']['Result'] | null
      /**
       * @description How good the numbers of the user were; null without a valid result, or if they have no
       *     number from before it was known
       */
      score: components['schemas']['Score'] | null
      /** @description Who pays whom, over all rounds; none without a valid result */
      settlements: components['schemas']['Settlement'][]
      may: components['schemas']['Rights']
    }
    Participant: {
      id: number
      /**
       * @description The user who asks, somebody else with an account, a guest without one, or somebody who
       *     deleted theirs
       * @enum {unknown}
       */
      kind: 'you' | 'account' | 'guest' | 'deleted'
      /** @description The username, or what the guest is called; null for a deleted account */
      name: string | null
    }
    Entry: {
      id: number
      /** @description The id of the participant */
      participant: number
      /** @description The number of the round it belongs to; null for an entry that only the user sees */
      round: number | null
      createdAt: components['schemas']['Time']
      madeAt: components['schemas']['MadeAt']
      probabilities: components['schemas']['Probabilities']
      note: components['schemas']['Note']
      mayDelete: boolean
    }
    Round: {
      number: number
      createdAt: components['schemas']['Time']
      /** @description The numbers of each are the entry with the number of the round */
      participants: {
        /** @description The id of the participant */
        participant: number
        maxBet: components['schemas']['MaxBet']
        /** @description Brier score of the numbers in this round, 0 is perfect; null without a valid result */
        brier: number | null
        /**
         * @description Won, or lost if negative, in hundredths of the unit; null without a valid result.
         *     All payouts of a round add up to 0.
         */
        payout: number | null
      }[]
    }
    Settlement: {
      /** @description The id of the participant who pays */
      from: number
      /** @description The id of the participant who gets it */
      to: number
      /** @description In hundredths of the unit */
      amount: number
    }
    /** @description What the user may do with the claim */
    Rights: {
      addEntry: boolean
      /** @description Make a wager of it */
      addRound: boolean
      edit: boolean
      /** @description Add or remove outcomes, not only rename them */
      changeOutcomes: boolean
      /** @description Set, change or clear it */
      setResult: boolean
      delete: boolean
    }
    Error: {
      error: {
        code: components['schemas']['ErrorCode']
        /** @description Plain English, can be shown to the user */
        message: string
      }
    }
    /** @enum {string} */
    ErrorCode:
      | 'address_taken'
      | 'confirmation_over'
      | 'conflict'
      | 'cross_origin'
      | 'has_result'
      | 'has_round'
      | 'internal'
      | 'invalid_address'
      | 'invalid_input'
      | 'invalid_request'
      | 'invalid_display_name'
      | 'invalid_username'
      | 'last_entry'
      | 'link_over'
      | 'mail_failed'
      | 'method_not_allowed'
      | 'not_allowed'
      | 'not_found'
      | 'not_logged_in'
      | 'other_account'
      | 'outcomes_fixed'
      | 'outdated_page'
      | 'round_entry'
      | 'too_large'
      | 'too_many_mails'
      | 'unavailable'
      | 'username_missing'
      | 'username_taken'
      | 'wrong_code'
  }
  responses: {
    /** @description The claim as the user sees it, after the change */
    Claim: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Claim']
      }
    }
    /** @description The request did not work */
    Error: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Error']
      }
    }
  }
  parameters: {
    /** @description The key of the account that the page shows */
    Account: string
    ClaimId: string
  }
  requestBodies: never
  headers: never
  pathItems: never
}
export type $defs = Record<string, never>
export type operations = Record<string, never>
