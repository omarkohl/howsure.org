/** From server/openapi.yaml, written by `make api-types`. Do not edit. */
export const API_VERSION = '14'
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
  '/contact': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    /** Who runs the site, also for visitors */
    get: {
      parameters: {
        query?: never
        header?: never
        path?: never
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description What the server is configured with, null if nothing */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              contact: {
                name: string
                email: string
              } | null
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
    /**
     * Choose or change the names, or turn mails on and off
     * @description `username_taken`: somebody has the username, or had it before: until they changed it, or deleted
     *     the account. That is also so for the same user. `too_many_names`: somebody can change it 3 times a day.
     */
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
            mailInvitation?: boolean
            mailResult?: boolean
            /** @enum {unknown} */
            language?: 'en' | 'de' | 'es' | 'fr' | 'pt'
            stakes?: string
            amount?: number
            shortcuts?: boolean
            startsWithTable?: boolean
            dateFormat?: components['schemas']['DateFormat']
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
     * Send a code to the present address, to change it
     * @description The new address is only checked here. It gets a code with `POST /me/email/new`. The limits are those of
     *     `POST /login`.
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
  '/me/email/new': {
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
     * Send a code to the new address, with the code from the present one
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
            confirmation: string
            code: string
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
     * Change the address with the code from the new one
     * @description The old address gets a notice, and all mails that were sent to it stop working. All other devices
     *     are logged out.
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
  '/admin/statistics': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /**
     * How much the site is used, for its admins
     * @description Only totals. Whatever was deleted does not count, also not for the time before.
     */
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
        /** @description The totals and the last 12 months */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              /** @description Accounts with a device that is logged in and was here within 30 days */
              active: number
              total: {
                accounts: number
                wagers: number
                predictions: number
              }
              /** @description Invitations to a wager by which somebody has joined */
              accepted: number
              /** @description Accounts that take part in two wagers or more */
              returning: number
              /** @description The present one first. They begin and end in UTC. */
              months: {
                month: string
                /** @description Made in this month */
                accounts: number
                wagers: number
                predictions: number
              }[]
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
  '/admin/address': {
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
     * Send a code to the admin of the site, to change the address of somebody else
     * @description The code goes to the address of the admin, not to the user. The limits are those of `POST /login`.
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
            username: string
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
  '/admin/address/confirm': {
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
     * Change the address of somebody else with the code
     * @description The old address gets a notice, all mails that were sent to it stop working, and the user is logged
     *     out on all devices. The new address gets no mail.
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
            username: string
            email: string
            confirmation: string
            code: string
          }
        }
      }
      responses: {
        /** @description The address is changed */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              username: string
              email: string
              /** @description The mail server has taken the notice to the old address */
              told: boolean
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
  '/admin/group-admins': {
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
    /** Make a member an admin of a group, whose admins do not answer */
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
            /** @description The id of the group */
            group: string
            username: string
          }
        }
      }
      responses: {
        /** @description Done, also if they were one already */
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
     * @description Everything goes at once, also wagers with guests. The user is logged out everywhere. The address can have
     *     a new account, but nobody can take the username again.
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
  '/unsubscribe/{kind}/{token}': {
    parameters: {
      query?: never
      header?: never
      path: {
        /** @description reminders, invitations or results */
        kind: string
        token: string
      }
      cookie?: never
    }
    /**
     * Lead to the page that turns the mails off
     * @description For mail programs that only open the address in `List-Unsubscribe`. It changes nothing.
     */
    get: {
      parameters: {
        query?: never
        header?: never
        path: {
          /** @description reminders, invitations or results */
          kind: string
          token: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The page of the link in the mail */
        303: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    /**
     * Turn mails off with the button of a mail program
     * @description The address is in the header `List-Unsubscribe` of these mails (RFC 8058). It works like the link in
     *     the mail, without a login and also from other sites. The body does not matter.
     */
    post: {
      parameters: {
        query?: never
        header?: never
        path: {
          /** @description reminders, invitations or results */
          kind: string
          token: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description No more mails of this kind */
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
  '/notifications': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The unread notifications about which the user can still do something, the latest first */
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
        /** @description At most 50. One that is answered or over is not among them */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              notifications: components['schemas']['Notification'][]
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
  '/notifications/read': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The notifications read in the last 30 days, the last read first */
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
        /** @description At most 100 */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              notifications: components['schemas']['Notification'][]
            }
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    /** Marks notifications of the user as read */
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
            ids: number[]
          }
        }
      }
      responses: {
        /** @description Done */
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
  '/push/state': {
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
     * What a browser subscribes to, and whether this session gets messages there
     * @description A POST, as the endpoint is a secret of the browser, which must not be in an address.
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
            /** @description That of the browser */
            endpoint: string | null
          }
        }
      }
      responses: {
        /** @description The public key of the server, in base64url, and whether it is on */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              publicKey: string
              isOn: boolean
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
  '/push/subscription': {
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
    /** Send notifications to this browser, as long as the session lasts */
    put: {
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
            /** @description https, at most 1000 characters */
            endpoint: string
            /** @description The public key of the browser, in base64url */
            p256dh: string
            /** @description Its secret, in base64url */
            auth: string
          }
        }
      }
      responses: {
        /** @description On */
        204: {
          headers: {
            [name: string]: unknown
          }
          content?: never
        }
        default: components['responses']['Error']
      }
    }
    post?: never
    /** Do not send to this browser any more */
    delete: {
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
            endpoint: string
          }
        }
      }
      responses: {
        /** @description Off */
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
            madeAt?: components['schemas']['Made']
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
            madeAt?: components['schemas']['Made']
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
  '/claims/{id}/copy': {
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
     * Make a private copy of a wager, in which the own log goes on
     * @description Only while `may.copy`. Private entries move to the copy, and those of the bet are copied,
     *     with their times. The bet stays here, but only the copy counts for the score of the user. Groups
     *     that see the log see it in the copy from then on.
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
            key?: components['schemas']['Key']
          }
        }
      }
      responses: {
        /** @description The copy */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              id: string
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
  '/claims/{id}/shares/{group}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        group: string
      }
      cookie?: never
    }
    get?: never
    /**
     * Let an own group see the own log
     * @description All numbers and notes, also those that are added later, and the result, but nothing about a wager. While
     *     others with an account take part, only for a group that sees the wager (`wager_not_shared`): its text belongs to
     *     them too. For the wager itself, all have to agree: see `POST /claims/{id}/proposals`.
     */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          group: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    post?: never
    /**
     * Take it back
     * @description The group sees that somebody has withdrawn a prediction, and when, but not which one.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          group: string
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
  '/claims/{id}/link': {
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
     * Replace the public link by another one
     * @description For each who takes part. The old one ends at once. Without a link, or if somebody has ended it, the answer is
     *     `public_link_over`. For the first one, all have to agree: see `POST /claims/{id}/proposals`.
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
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    /**
     * End the public link
     * @description For each who takes part. For another one, all have to agree again. No error if there is none.
     */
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
  '/claims/{id}/leave': {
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
     * Leave the wager
     * @description Only while `may.leave`, so once it has started. The bet stays valid: the user still sees it and still has a
     *     say in the result, in cancelling it and in another text. A second time changes nothing.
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
            version?: components['schemas']['Version']
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    /** Come back into the wager */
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
            madeAt?: components['schemas']['Made']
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
     * Make a wager of a prediction, but only once
     * @description With guests only, who have no account, the user enters everything: nothing is hidden and the
     *     round counts at once. Otherwise it waits (`waiting`) for those who are invited: nobody sees numbers,
     *     notes and max bets of others before all have answered.
     *
     *     A wager has one round. If there is one already, also a cancelled one, the answer is `has_round`: to bet
     *     again, make a new claim.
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
            madeAt?: components['schemas']['Made']
            stakes: components['schemas']['Stakes']
            own: components['schemas']['Bet']
            /** @description All of them are new */
            guests?: components['schemas']['Guest'][]
            /** @description With everybody who takes part in the wager, there are at most 8 people */
            invitations?: components['schemas']['NewInvitation'][]
            /** @description The ids of own groups that will see the wager. Later, all have to agree. */
            groups?: string[]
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
  '/claims/{id}/rounds/{round}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        /** @description The number of the round that waits */
        round: components['parameters']['Round']
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /**
     * Withdraw a waiting round
     * @description Only for the owner. Nobody sees any numbers of it. The claim is a prediction again, and the numbers of the
     *     owner are a private entry. All others leave it, with everything they have entered.
     */
    delete: {
      parameters: {
        query: {
          /**
           * @description The version of the claim that the user has seen. What the request does depends on
           *     who else is missing, and a new round can have the number of one that was withdrawn.
           */
          version: components['parameters']['SeenVersion']
        }
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          /** @description The number of the round that waits */
          round: components['parameters']['Round']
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
  '/claims/{id}/rounds/{round}/start': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        /** @description The number of the round that waits */
        round: components['parameters']['Round']
      }
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Start a waiting round with those who are ready, at least two
     * @description Only for the owner. Open invitations end.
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
          /** @description The number of the round that waits */
          round: components['parameters']['Round']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version: components['schemas']['Version']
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
  '/claims/{id}/rounds/{round}/answer': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        /** @description The number of the round that waits */
        round: components['parameters']['Round']
      }
      cookie?: never
    }
    get?: never
    /**
     * Replace the own numbers in a waiting round
     * @description The others do not notice other numbers, only who takes part.
     */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          /** @description The number of the round that waits */
          round: components['parameters']['Round']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            version: components['schemas']['Version']
            madeAt?: components['schemas']['Made']
            own: components['schemas']['Bet']
            /**
             * @description Only from the owner, also new ones. Whoever is not here keeps what they have, or does not
             *     take part.
             */
            guests?: components['schemas']['Guest'][]
            /** @description Only from the owner; the ids of guests who do not take part any more */
            without?: number[]
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    post?: never
    /**
     * Do not take part
     * @description Not for the owner, who withdraws the round. A person leaves the claim with everything they have entered, so a
     *     second request gets `not_found`.
     */
    delete: {
      parameters: {
        query: {
          /**
           * @description The version of the claim that the user has seen. What the request does depends on
           *     who else is missing, and a new round can have the number of one that was withdrawn.
           */
          version: components['parameters']['SeenVersion']
        }
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          /** @description The number of the round that waits */
          round: components['parameters']['Round']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The user has left the claim */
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
    patch?: never
    trace?: never
  }
  '/claims/{id}/invitations': {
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
     * Invite one more person while a round waits
     * @description The answer does not tell whether they have an account.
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
            kind: components['schemas']['InvitationKind']
            text: string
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
  '/claims/{id}/invitations/{invitation}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        invitation: number
      }
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Renew it
     * @description For 7 days, with a new token: the old one does not work any more. Also for one that has expired or
     *     was declined.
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
          invitation: number
        }
        cookie?: never
      }
      requestBody: components['requestBodies']['Stamp']
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    /**
     * Withdraw it
     * @description If nobody else is missing, the round starts, or ends if there are fewer than two people.
     */
    delete: {
      parameters: {
        query: {
          /**
           * @description The version of the claim that the user has seen. What the request does depends on
           *     who else is missing, and a new round can have the number of one that was withdrawn.
           */
          version: components['parameters']['SeenVersion']
          /**
           * @description What the user expects of the round. If something else would happen, nothing does (`conflict`):
           *     another invitation can have expired since they looked, which changes no version.
           */
          then: 'waits' | 'starts' | 'ends'
        }
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          invitation: number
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
  '/invitations/lookup': {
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
     * Who invites, and to what
     * @description Works with a token also without a login. Unknown, used, declined and expired invitations all get
     *     `invitation_over`, except for the user who has joined with it.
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
          'application/json': components['schemas']['Invited']
        }
      }
      responses: {
        /** @description The invitation */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Offer']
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
  '/invitations/join': {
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
     * Join with numbers
     * @description A second request of the same user changes nothing and gets the claim as it is now: the answer to
     *     the first one may have been lost.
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
            token?: components['schemas']['InvitationToken']
            invitation?: components['schemas']['InvitationId']
            /**
             * @description From the lookup. If text, details, outcomes or unit are others by now, nothing happens
             *     (`conflict`).
             */
            terms: string
            madeAt?: components['schemas']['Made']
            probabilities: components['schemas']['Probabilities']
            note?: components['schemas']['Note']
            maxBet: components['schemas']['MaxBet']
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
  '/invitations/decline': {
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
     * Do not take part
     * @description Works with a token also without a login. A second request gets `invitation_over`.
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
          'application/json': components['schemas']['Invited']
        }
      }
      responses: {
        /** @description Done */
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
  '/invitations/off': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Turn the mails about invitations off with the link in one of them
     * @description Without a login, as the mail may be read on another device. The link works for 90 days, also
     *     more than once, and turns nothing on. Invitations are still on the start page.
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
        /** @description No more mails about invitations for the person who got the mail */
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
  '/people': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /**
     * With whom the user has had a wager, the latest first, to invite them again
     * @description Only people with an account, after a round was revealed, and nobody whom the user has blocked.
     */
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
        200: components['responses']['People']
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
  '/guests/link': {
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
     * A link with which a guest of the user takes over their wagers with an account
     * @description For all wagers of the user with a guest of this name, without regard to case. It works for 7 days and one
     *     account. As long as there is one for the guest, it is the same again, for another 7 days.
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
            /** @description As in the wagers */
            name: string
            /** @description Another link. The one before does not work any more. */
            fresh?: boolean
          }
        }
      }
      responses: {
        /** @description The new link */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              token: string
              expiresAt: components['schemas']['Time']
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
  '/links/lookup': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * What a public link leads to
     * @description Needs no login, and is the same for everybody. A link that is unknown or has ended gets `public_link_over`.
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
            /** @description From `/public/<token>` */
            token: string
          }
        }
      }
      responses: {
        /** @description The present state */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['PublicClaim']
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
  '/links/mail': {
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
     * Send a link that the user has made to an email address
     * @description The link is that of an invitation to a wager or a group, or of a guest. The address is not stored. `too_many_mails`: a user can send 10 a day,
     *     an address gets 2 a day, and there is a limit for each connection. `mail_refused`: whoever has the address wants none.
     *     The answer does not tell whether the address has an account.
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
            token: string
            email: string
          }
        }
      }
      responses: {
        /** @description It is on its way, if the address takes it */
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
  '/guests/lookup': {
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
     * What the link for a guest leads to
     * @description Works also without a login, but then it only says who has sent it. Unknown, replaced, used and expired ones get
     *     `invitation_over`.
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
      requestBody: components['requestBodies']['GuestToken']
      responses: {
        /** @description The link works */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              inviter: components['schemas']['Person']
              /** @description The user has accepted it already */
              accepted: boolean
              /** @description Null without a login, or before there is a username */
              guest: components['schemas']['GuestWagers'] | null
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
  '/guests/accept': {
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
     * Take over the wagers of a guest
     * @description The user takes the place of the guest, with their numbers, results and payments. No error for whoever has done it
     *     already. The owner cannot do it (`own_guest`).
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
      requestBody: components['requestBodies']['GuestToken']
      responses: {
        /** @description Done */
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
  '/guests/decline': {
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
     * Say that the wagers of a guest are those of somebody else
     * @description The link ends, and its owner gets a notice. The guest stays as they are. After the wagers were taken over, the
     *     answer is `invitation_over`. The owner cannot do it (`own_guest`).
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
      requestBody: components['requestBodies']['GuestToken']
      responses: {
        /** @description Done */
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
  '/pictures': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /**
     * The pictures of people that the user can see, the own one included
     * @description Those of people in a common group or claim, and of those who invite the user. Everybody else has initials.
     */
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
        200: components['responses']['Pictures']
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
  '/pictures/{id}': {
    parameters: {
      query?: never
      header?: never
      path: {
        id: string
      }
      cookie?: never
    }
    /**
     * One of these pictures
     * @description Another picture gets another id, so browsers can keep it.
     */
    get: {
      parameters: {
        query?: never
        header?: never
        path: {
          id: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description The picture */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'image/jpeg': string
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
  '/me/picture': {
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
    /** Show a picture instead of the initials */
    put: {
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
            /** @description A square JPEG in base64, at most 256 pixels wide */
            jpeg: string
          }
        }
      }
      responses: {
        200: components['responses']['Pictures']
        default: components['responses']['Error']
      }
    }
    post?: never
    /** Show the initials again */
    delete: {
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
        200: components['responses']['Pictures']
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/people/lookup': {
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
     * Say whether somebody has a username
     * @description If nobody has it, the answer is `invalid_input`, as for an invitation. After 20 of these in a day it is
     *     `too_many_names`, unless the user is in a common wager or group with the person. It does not tell whether somebody has
     *     blocked the user.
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
            username: string
          }
        }
      }
      responses: {
        /** @description Somebody has it */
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
  '/blocks': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** Whom the user has blocked */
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
        200: components['responses']['People']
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
  '/notices/{id}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: number
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /**
     * Close a notice
     * @description No error if it is closed already.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: number
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description It is gone */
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
    patch?: never
    trace?: never
  }
  '/blocks/{username}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        username: string
      }
      cookie?: never
    }
    get?: never
    /**
     * Block somebody
     * @description The user does not hear of their invitations any more, neither on the start page nor by mail. They do
     *     not notice. A link of them still works, and so do common wagers. Returns everybody who is blocked.
     */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          username: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['People']
        default: components['responses']['Error']
      }
    }
    post?: never
    /**
     * Do not block somebody any more
     * @description Their open invitations are there again. No error if they were not blocked. Returns everybody who is
     *     still blocked.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          username: string
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['People']
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The groups of the user, by name */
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
        /** @description The groups */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              groups: {
                id: string
                name: components['schemas']['GroupName']
                /** @description How many there are */
                members: number
                admin: components['schemas']['IsAdmin']
                /** @description Of the other members */
                usernames: string[]
                /** @description Of the same people, in the same order. The username for whoever has no display name */
                names: string[]
                /** @description When the group got the last wager in which the user takes part */
                lastWagerAt: components['schemas']['Time'] | null
              }[]
            }
          }
        }
        default: components['responses']['Error']
      }
    }
    put?: never
    /**
     * Make a group, with the user as its first admin
     * @description Somebody can be in 50 groups (`too_many_groups`).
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
      requestBody: components['requestBodies']['GroupName']
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/shared': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** What all groups of the user can see, also what the user has shared */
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
        /** @description The groups by name */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              groups: {
                id: string
                name: components['schemas']['GroupName']
                /** @description What was shared last comes first */
                shared: components['schemas']['SharedClaim'][]
              }[]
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
  '/groups/{id}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
      }
      cookie?: never
    }
    /**
     * A group with its members
     * @description Only for members. All others get the same answer as for a group that does not exist.
     */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    put?: never
    post?: never
    delete?: never
    options?: never
    head?: never
    /**
     * Rename a group
     * @description Only for admins
     */
    patch: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
        }
        cookie?: never
      }
      requestBody: components['requestBodies']['GroupName']
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    trace?: never
  }
  '/groups/{id}/rankings': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
      }
      cookie?: never
    }
    /**
     * Compare the members
     * @description Counted is what the group has seen before the result was known, for "this year" by the day of the result.
     */
    get: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        /** @description Both rankings, for this year and for all time */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['Rankings']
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
  '/groups/{id}/link': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
      }
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Make a new link to join, for 7 days
     * @description Only for admins. The link before does not work any more.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{id}/invitations': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
      }
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Invite one person for 7 days, on their start page or with a link
     * @description Only for admins. With a name instead of a username, the invitation has a link for this one person, which works once.
     *     It counts for the 20 invitations of a day (`too_many_invitations`). For a username that nobody has, see
     *     `/people/lookup`. The user does not hear whether the person has blocked them.
     */
    post: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json':
            | {
                username: string
              }
            | {
                /** @description How the user calls the person */
                name: string
              }
        }
      }
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{id}/invitations/{invitation}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
        invitation: number
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /**
     * Withdraw an invitation, or take one that is over from the list
     * @description Only for admins. No error if it is gone already.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
          invitation: number
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/{id}/members/{member}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['GroupId']
        /** @description The id of the member, as usernames can change */
        member: number
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /**
     * Remove a member, or leave
     * @description With the own id the user leaves, which everybody may. Only admins can remove others. The link to join ends
     *     then, as the person may have it, also if they have left already, which is no error.
     *
     *     If no admin is left, the member who joined first becomes one. A group without members is deleted.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
          /** @description The id of the member, as usernames can change */
          member: number
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Group']
        /** @description The user has left */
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
     * Make a member an admin
     * @description Only for admins. Nobody can take it away again, but any admin can remove any member.
     */
    patch: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['GroupId']
          /** @description The id of the member, as usernames can change */
          member: number
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            /** @constant */
            admin: true
          }
        }
      }
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    trace?: never
  }
  '/groups/lookup': {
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
     * What a link to join, or an invitation, leads to
     * @description A link works also without a login, but then it only says that the link works. Unknown, replaced, declined and
     *     expired ones get `invitation_over`, and so does an invitation to somebody else.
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
      requestBody: components['requestBodies']['InvitedToGroup']
      responses: {
        /** @description The link works */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': {
              /** @description The link is for one person, who can also decline */
              forOne: boolean
              /** @description The id of the group if the user is in it already */
              joined: string | null
              /** @description Null without a login, or before there is a username */
              group: {
                name: components['schemas']['GroupName']
                members: components['schemas']['Person'][]
              } | null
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
  '/groups/join': {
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
     * Join a group with its link or an invitation
     * @description No error for somebody who is in the group already. A group can have 100 members (`group_full`), and
     *     somebody can be in 50 groups (`too_many_groups`).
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
      requestBody: components['requestBodies']['InvitedToGroup']
      responses: {
        200: components['responses']['Group']
        default: components['responses']['Error']
      }
    }
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/groups/decline': {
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
     * Say no to an invitation
     * @description A second request gets `invitation_over`, and so does the link of the group, which is for everybody. The link for one
     *     person works without a login too.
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
      requestBody: components['requestBodies']['InvitedToGroup']
      responses: {
        /** @description Done */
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
     *     the order of the calculator: it decides who gets the rest of a payout. If nobody is the user, they only write
     *     down a bet of others, and decide about its result.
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
            madeAt?: components['schemas']['Made']
            text: components['schemas']['ClaimText']
            details?: components['schemas']['Details']
            expectedOn?: components['schemas']['ExpectedOn']
            outcomes: components['schemas']['Label'][]
            stakes: components['schemas']['Stakes']
            participants: components['schemas']['Better'][]
            /**
             * @description If it was known already. It counts for the bet in any case, but gives the user a score only if
             *     `madeAt` says that the numbers are older than the result.
             */
            result?: {
              /** @description Its position in the list */
              outcome: number
              knownOn: components['schemas']['KnownOn']
              /** @description As in `PUT /claims/{id}/result`. Without it, the result is known since now, whatever `madeAt` says */
              knownAt?: components['schemas']['Time']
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
            madeAt?: components['schemas']['Made']
            /** @description The id of the outcome, or null for "no valid result" */
            outcome: number | null
            knownOn: components['schemas']['KnownOn']
            /**
             * @description For a day that is over: its end in the time zone of the user. It can be left out if the
             *     result became known today; then it is the moment at which the user said so (`madeAt`).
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
  '/claims/{id}/proposals': {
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
     * Propose what needs the consent of the others
     * @description Whoever proposes agrees. If nobody else has a say, it is accepted at once. A disputed result is
     *     replaced; as long as nobody disputes it, there can be no other one (`result_proposed`). Not while the
     *     round waits (`round_waits`).
     *
     *     To cancel a round, all with an account in it have to say yes within 7 days. To change the text, or who sees the
     *     wager, all with an account are asked, and silence for 7 days is a yes. For a public link, all with an account have to
     *     say yes within 7 days, as for cancelling. A prediction can have one too, without asking anybody. Only one of them at a time (`cancel_proposed`,
     *     `change_proposed`, `share_proposed`, also for a public link), and not while a result is proposed (`result_proposed`). Whoever can change the text alone does it with
     *     `PATCH /claims/{id}`.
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
            /** @description Required for the other kinds than a result */
            version?: components['schemas']['Version']
            madeAt?: components['schemas']['Made']
            kind: components['schemas']['ProposalKind']
            /** @description The number of the round to cancel, for that kind */
            round?: number
            change?: components['schemas']['NewText']
            /**
             * @description For that kind: a group that will see the wager, of which the user is a member. Or with `withdraw`,
             *     one that will not see it any more.
             */
            share?: {
              group: string
              withdraw?: boolean
            }
            /**
             * @description For that kind: a public link. If nobody else with an account takes part and there is one already, it only
             *     changes whether the notes can be read.
             */
            link?: {
              /** @description The notes can be read too. Not if others with an account take part */
              notes?: boolean
            }
            /** @description As in `PUT /claims/{id}/result`, for that kind */
            result?: {
              outcome: number | null
              knownOn: components['schemas']['KnownOn']
              knownAt?: components['schemas']['Time']
              /**
               * @description Also those count that have started after the result was known. If there are any,
               *     all have to say yes, whatever is chosen here.
               */
              allRounds?: boolean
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
  '/claims/{id}/proposals/{proposal}': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        proposal: components['parameters']['ProposalId']
      }
      cookie?: never
    }
    get?: never
    put?: never
    post?: never
    /**
     * Withdraw an own proposal
     * @description A round that waits goes on. Its links get back the time in which a result was proposed, and it does
     *     not start for two days.
     */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          proposal: components['parameters']['ProposalId']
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
  '/claims/{id}/settlements/{settlement}/received': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        settlement: number
      }
      cookie?: never
    }
    get?: never
    /**
     * Mark a payment as received
     * @description Only with `mayMark`. A second time changes nothing. `payment_over` if a correction has replaced it.
     */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          settlement: number
        }
        cookie?: never
      }
      requestBody?: never
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    post?: never
    /** Say that a payment is not received after all */
    delete: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          settlement: number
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
  '/payments': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path?: never
      cookie?: never
    }
    /** The open payments of the user, and those of others that only the user can mark */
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
        /** @description One for each payment; the page puts them together by person and unit */
        200: {
          headers: {
            [name: string]: unknown
          }
          content: {
            'application/json': components['schemas']['PaymentList']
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
  '/claims/{id}/proposals/{proposal}/vote': {
    parameters: {
      query?: never
      header?: {
        /** @description The key of the account that the page shows */
        'X-Account'?: components['parameters']['Account']
      }
      path: {
        id: components['parameters']['ClaimId']
        proposal: components['parameters']['ProposalId']
      }
      cookie?: never
    }
    get?: never
    /**
     * Agree or not, also instead of an earlier vote
     * @description If the proposal was decided, withdrawn or replaced, the answer is `proposal_over`.
     */
    put: {
      parameters: {
        query?: never
        header?: {
          /** @description The key of the account that the page shows */
          'X-Account'?: components['parameters']['Account']
        }
        path: {
          id: components['parameters']['ClaimId']
          proposal: components['parameters']['ProposalId']
        }
        cookie?: never
      }
      requestBody: {
        content: {
          'application/json': {
            key?: components['schemas']['ChangeKey']
            agree: boolean
          }
        }
      }
      responses: {
        200: components['responses']['Claim']
        default: components['responses']['Error']
      }
    }
    post?: never
    delete?: never
    options?: never
    head?: never
    patch?: never
    trace?: never
  }
  '/results/off': {
    parameters: {
      query?: never
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /**
     * Turn the mails about proposed results off with the link in one of them
     * @description As `/invitations/off`. Proposals are still on the start page.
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
        /** @description No more mails about proposed results for the person who got the mail */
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
         * @description The answers to `/claims` for both kinds and to `/tasks`, and all claims without a result or with a proposal, so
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
      /** @description Wants a mail when somebody invites them */
      mailInvitation: boolean
      /** @description Wants a mail when somebody proposes a result, and the reminder of it */
      mailResult: boolean
      language: components['schemas']['LanguageOrNull']
      stakes: components['schemas']['StakesOrNull']
      amount: components['schemas']['AmountOrNull']
      /** @description Uses keyboard shortcuts */
      shortcuts: boolean
      /** @description The app opens with the table of everything */
      startsWithTable: boolean
      dateFormat: components['schemas']['DateFormat']
      /** @description Is an admin of the site */
      admin: boolean
    }
    /**
     * @description For days in the app. `auto` is as the language and the browser do.
     * @enum {unknown}
     */
    DateFormat: 'auto' | 'DD.MM.YYYY' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD'
    /** @description At stake in the last wager, in hundredths. Null until then. */
    AmountOrNull: number | null
    /**
     * @description Chosen last on any device, and used for mails. Null until then.
     * @enum {unknown}
     */
    LanguageOrNull: 'en' | 'de' | 'es' | 'fr' | 'pt' | null
    /** @description The unit that was chosen last on any device. Null until then. */
    StakesOrNull: string | null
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
        /** @description A JPEG in base64 */
        picture: string | null
        key: string
        username: string | null
        displayName: string | null
        email: string
        remindResult: boolean
        mailInvitation: boolean
        mailResult: boolean
        language: components['schemas']['LanguageOrNull']
        stakes: components['schemas']['StakesOrNull']
        amount: components['schemas']['AmountOrNull']
        shortcuts: boolean
        startsWithTable: boolean
        dateFormat: components['schemas']['DateFormat']
        admin: boolean
        createdAt: components['schemas']['Moment']
        /** @description One for each device that is logged in */
        sessions: {
          lastSeenAt: components['schemas']['Moment']
        }[]
        /** @description The codes that were sent in the last day */
        mails: {
          /** @enum {unknown} */
          purpose: 'login' | 'email' | 'delete' | 'admin'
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
        /** @description The mails about invitations in the last 90 days */
        invitationMails: {
          sentAt: components['schemas']['Moment']
        }[]
        /** @description The mails about proposed results in the last 90 days */
        resultMails: {
          sentAt: components['schemas']['Moment']
        }[]
        blocked: {
          username: string
          since: components['schemas']['Moment']
        }[]
      }
      claims: components['schemas']['ExportedClaim'][]
      /** @description To the user, who has not joined */
      invitations: components['schemas']['ExportedReceived'][]
      /** @description What has become of invitations to others, until the user closes it */
      notices: {
        kind: components['schemas']['NoticeKind']
        name: string
        username: string | null
        /** @description Its text */
        claim: string | null
        createdAt: components['schemas']['Moment']
      }[]
      /** @description The same for groups */
      groupInvitations: components['schemas']['ExportedReceived'][]
      /** @description Without the links to join, as whoever has the file could use them */
      groups: {
        name: components['schemas']['GroupName']
        createdAt: components['schemas']['Moment']
        joinedAt: components['schemas']['Moment']
        admin: components['schemas']['IsAdmin']
        members: {
          name: components['schemas']['PersonName']
          username: components['schemas']['PersonUsername']
          admin: boolean
        }[]
        /** @description Who has not joined; empty if the user is no admin */
        invited: {
          name: components['schemas']['PersonName']
          username: components['schemas']['PersonUsername']
          createdAt: components['schemas']['Moment']
          expiresAt: components['schemas']['Moment']
          open: boolean
        }[]
        /** @description What the group sees of predictions that the user has taken back */
        withdrawn: {
          sharedAt: components['schemas']['Moment']
          withdrawnAt: components['schemas']['Moment']
        }[]
      }[]
    }
    ExportedReceived: {
      inviter: components['schemas']['Person']
      createdAt: components['schemas']['Moment']
      expiresAt: components['schemas']['Moment']
      declinedAt: components['schemas']['MomentOrNull']
    }
    ExportedShare: {
      name: components['schemas']['GroupName']
      sharedAt: components['schemas']['Moment']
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
        username: string | null
        leftAt: components['schemas']['MomentOrNull']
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
        revealedAt: components['schemas']['Moment']
        cancelledAt: components['schemas']['MomentOrNull']
        /** @description False if it started after the result was known */
        counts: boolean
        participants: {
          name: string | null
          maxBet: number
          brier: number | null
          payout: number | null
        }[]
      }[]
      /** @description The round in which not everybody has answered yet */
      waiting: null | {
        number: number
        createdAt: components['schemas']['Moment']
        people: {
          name: string | null
          /** @description Null if it is hidden */
          maxBet: number | null
        }[]
        invitations: {
          label: string
          state: components['schemas']['InvitationState']
          expiresAt: components['schemas']['MomentOrNull']
        }[]
      }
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
        /** Format: date-time */
        receivedAt: string | null
      }[]
      /** @description What waits for the consent of somebody */
      proposals: {
        kind: components['schemas']['ProposalKind']
        proposer: string | null
        createdAt: components['schemas']['Moment']
        madeAt: components['schemas']['MomentOrNull']
        voters: {
          name: string | null
          agrees: boolean | null
          silentUntil: components['schemas']['MomentOrNull']
        }[]
        /** @description Null for "no valid result", and for another kind, as the next ones */
        outcome: string | null
        /** Format: date */
        knownOn: string | null
        knownAt: components['schemas']['MomentOrNull']
        allRounds: boolean | null
        /** @description The one to cancel */
        round: number | null
        /** @description The name of the one to see the wager */
        group: string | null
        /** @description Or not to see it any more */
        withdraw: boolean | null
        /** @description The new text; null for another kind */
        change: {
          text: string
          details: string
          outcomes: string[]
        } | null
      }[]
      /** @description The id of the copy in which the log of the user goes on, and counts */
      logMovedTo: string | null
      /** @description The id of the claim from which the log has moved here */
      copyOf: string | null
      /**
       * @description The user once did not agree to a result of this claim, so their silence never counts as a yes to one.
       *     Only for the user: what the others have said before is not in the file.
       */
      hasDisputed: boolean
      /** @description Those that see the wager */
      groups: components['schemas']['ExportedShare'][]
      /** @description Those that see the log of the user */
      logGroups: components['schemas']['ExportedShare'][]
      /** @description What groups still see of entries that were deleted from a shared log */
      deletedEntries: {
        participant: string | null
        createdAt: components['schemas']['Moment']
        madeAt: components['schemas']['MomentOrNull']
      }[]
      /** @description Since when there is a public link. The link itself is not in the file, as whoever has the file could read the claim with it */
      publicSince: components['schemas']['MomentOrNull']
      /** @description The earlier texts, the oldest first */
      versions: {
        text: string
        details: string
        outcomes: string[]
        replacedAt: components['schemas']['Moment']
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
     * @description Raised by each change of the claim that the user can see. In a request, it is the version that the user has seen: if
     *     the claim has another one by now, nothing is changed (`conflict`). Without it, the change is made
     *     in any case.
     */
    Version: number
    /**
     * @description When the user made this, in seconds since 1970, if that is older than the request: it had to wait for a connection, or
     *     the numbers are from a piece of paper. This is the moment that counts. Nobody can check it, so the server stores its own
     *     time too, and people see both. Without it, or within the last minute, it is now. The same goes for the next 14 hours, as
     *     a clock can be wrong; anything later is refused. Noon in UTC stands for a day without a time: people read only the day.
     *     Numbers for a wager with invitations can be older than the wager, which starts when all have answered.
     */
    Made: number
    /**
     * @description When the user made it, as the request says: then this time counts, not that of the server. Null if it came
     *     at once, or within a minute.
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
      /** @description Null if the result was known before the first number, or if the log goes on in a copy */
      score: components['schemas']['Score'] | null
      /**
       * @description All that the user has said, in the order of time. Each one is valid until the next one, the last
       *     one until the result was known. None if the log goes on in a copy: that has them
       */
      numbers: {
        from: components['schemas']['Time']
        probabilities: components['schemas']['Probabilities']
      }[]
      /**
       * @description The numbers of the bet against those of each of the others. None for a prediction. People whose
       *     account is deleted are left out
       */
      duels: {
        name: string
        /** @description Null for a guest */
        username: string | null
        /** @description How much better the Brier score of the user is. Below 0, the other one was closer */
        lead: number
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
    /**
     * @description A new one with a name, one who is in the wager already, or somebody who was invited to a waiting round with a link or by
     *     email, has not joined, and lets the owner type their numbers. Their link then leads to the wagers of the guest.
     */
    Guest: {
      /** @description The id of the guest who is in the wager already */
      participant?: number
      invitation?: components['schemas']['InvitationId']
      /**
       * @description Of a new guest. Different from the others, and neither "you" nor the username. The server joins
       *     spaces and removes invisible characters.
       */
      name?: string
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
      payments: components['schemas']['PaymentList']
    }
    Received: {
      id: components['schemas']['InvitationId']
      inviter: components['schemas']['Person']
      createdAt: components['schemas']['Time']
      expiresAt: components['schemas']['Time']
    }
    Tasks: {
      /**
       * @description That the user has not answered yet, the oldest first. What they are about comes with
       *     `/invitations/lookup`: anybody can invite somebody whose username they know.
       */
      invitations: components['schemas']['Received'][]
      /** @description The same for groups, with `/groups/lookup`. Their ids are others. */
      groupInvitations: components['schemas']['Received'][]
      /**
       * @description What has become of invitations of the user, the latest first. Each one stays until the user closes it, or
       *     invites the same person to the same claim again.
       */
      notices: components['schemas']['Notice'][]
      /** @description Wagers that wait for people, the newest first */
      rounds: components['schemas']['ClaimSummary'][]
      /**
       * @description Claims in which something waits for the consent of somebody, the newest first; also those that wait
       *     only for others. Each claim is in one of the lists only: one with a proposal is here, unless the user
       *     has agreed to cancel a round and can do something else in the claim.
       */
      proposals: components['schemas']['ClaimSummary'][]
      /**
       * @description Open claims whose result is expected, the soonest first: all of today and before, and the
       *     next few. The server does not know the time zone, so the page decides which ones are due.
       */
      results: components['schemas']['ClaimSummary'][]
      /** @description The other open claims for which the user has entered numbers last, the latest first. Only a few. */
      latest: components['schemas']['ClaimSummary'][]
      /** @description How many payments are open, see `/payments` */
      payments: {
        toGet: number
        toPay: number
        forOthers: number
      }
      /** @description False for a new account */
      hasClaims: boolean
    }
    GuestWagers: {
      name: string
      /**
       * @description Those that the user gets, the latest first. Those in which they take part already are not there: the guest
       *     stays in them.
       */
      wagers: components['schemas']['GuestWager'][]
    }
    /** @description Enough to tell whether it is one's own. The numbers and the max bet are what was typed for the guest. */
    GuestWager: {
      text: components['schemas']['ClaimText']
      /** @description When the server got the bet */
      createdAt: components['schemas']['Time']
      madeAt: components['schemas']['MadeAt']
      others: components['schemas']['Person'][]
      stakes: components['schemas']['Stakes']
      outcomes: string[]
      probabilities: components['schemas']['Probabilities']
      maxBet: components['schemas']['MaxBet']
    }
    /**
     * @description Does not take part; has not answered in time; whoever has opened the link of a guest is somebody else.
     *     Whoever has blocked the user looks like the second.
     * @enum {unknown}
     */
    NoticeKind: 'declined' | 'expired' | 'not_mine'
    Notice: {
      id: number
      kind: components['schemas']['NoticeKind']
      /** @description Of whom. The display name if the user may see it */
      name: string
      /** @description Null if they were not invited by a username */
      username: string | null
      /** @description Null if it is about all wagers with a guest */
      claim: {
        id: string
        text: components['schemas']['ClaimText']
        /** @description False if it is a prediction again */
        isWager: boolean
      } | null
      createdAt: components['schemas']['Time']
    }
    Notification: {
      id: number
      /**
       * @description What waits for the user. Those of a proposal are its kind
       * @enum {unknown}
       */
      kind:
        | 'invitation'
        | 'group_invitation'
        | 'due'
        | 'result'
        | 'cancel'
        | 'change'
        | 'share'
        | 'link'
      /** @description The first one about the proposal was not answered */
      isReminder: boolean
      /** @description Of whom it comes, null if nobody or the account is gone */
      name: string | null
      /** @description Null with an invitation */
      claim: {
        id: string
        text: components['schemas']['ClaimText']
        isWager: boolean
      } | null
      /** @description The name */
      group: string | null
      /** @description The id of an invitation to a wager or a group, for its page */
      invitation: number | null
      createdAt: components['schemas']['Time']
    }
    ClaimSummary: {
      id: string
      text: components['schemas']['ClaimText']
      expectedOn: components['schemas']['ExpectedOn']
      outcomes: components['schemas']['Outcome'][]
      /** @description The names of the other people, null for a deleted account */
      others: (string | null)[]
      /** @description Of the same people, in the same order; null for whoever has no account */
      usernames: (string | null)[]
      /** @description Who can still join, if a round waits. The username is what somebody has typed, and null for a link or a mail. The name is the display name if the user may see it. */
      invited: {
        name: string
        username: string | null
      }[]
      /**
       * @description The last numbers of the user; in a wager, those of the bet, also if it waits. Empty if the user has only
       *     written down a bet of others.
       */
      probabilities: number[]
      /** @description When the user entered them */
      updatedAt: components['schemas']['Time']
      result: components['schemas']['Result'] | null
      /** @description Null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      /** @description What the user wins or loses, in hundredths of the unit; null without a bet or a valid result */
      payout: number | null
      /** @description As in the claim; null also while it is open */
      score: components['schemas']['Score'] | null
      /** @description A round waits for people. Then it is a wager, also if nothing counts yet. */
      waiting: boolean
      /** @description Empty before the start, for a prediction, and for somebody who has left */
      bets: components['schemas']['PersonalBet'][]
      /** @description The user takes part in a round that has started, so there can be a result. */
      hasBet: boolean
      /** @description Somebody else with an account takes part, so nobody can set the result alone. */
      shared: boolean
      /** @description The user has left the wager */
      left: boolean
      /**
       * @description Who can read it beside those who take part: `public` with a public link, else `groups` if a group sees the
       *     wager or the log of the user. Null for nobody.
       * @enum {unknown}
       */
      seenBy: 'public' | 'groups' | null
      proposals: {
        kind: components['schemas']['ProposalKind']
        /** @description Somebody does not agree */
        disputed: boolean
        /** @description The user has said yes or no */
        voted: boolean
      }[]
    }
    Claim: {
      id: string
      version: components['schemas']['Version']
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      expectedOn: components['schemas']['ExpectedOn']
      /** @description In seconds. Null for a member of a group who takes no part */
      createdAt: number | null
      /** @description When text, details, date or outcomes were changed for the last time; null for never */
      editedAt: components['schemas']['Time'] | null
      editedMadeAt: components['schemas']['MadeAt']
      /** @description The same for all rounds; null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      outcomes: components['schemas']['Outcome'][]
      participants: components['schemas']['Participant'][]
      /**
       * @description Those that the user may see, the oldest first: the own ones, those of others in rounds that
       *     have started, and those of shared logs. In a waiting round, the owner also sees those of the guests.
       */
      entries: components['schemas']['Entry'][]
      /** @description At most one; none for a prediction, or while it waits */
      rounds: components['schemas']['Round'][]
      /** @description The round in which not everybody has answered yet */
      waiting: components['schemas']['WaitingRound'] | null
      result: components['schemas']['Result'] | null
      /**
       * @description How good the numbers of the user were; null without a valid result, if they have no
       *     number from before it was known, or if their log goes on in a copy
       */
      score: components['schemas']['Score'] | null
      /** @description Who pays whom, over all rounds; none without a valid result */
      settlements: components['schemas']['Settlement'][]
      /**
       * @description What the user can lose in all rounds that count, in hundredths of the unit: the lowest max bet of
       *     each one with them, and their own max bet in the one that waits
       */
      atRisk: number
      /** @description What waits for the consent of somebody, at most one of each kind */
      proposals: components['schemas']['Proposal'][]
      /**
       * @description The texts before each change to which all had to agree, the oldest first. What the owner has changed alone
       *     is not here: nobody else has agreed to it.
       */
      versions: components['schemas']['OldText'][]
      /** @description The copy of the user in which their log goes on. Only that counts for their score then. */
      logMovedTo: string | null
      /** @description The claim from which the log of the user has moved here */
      copyOf: string | null
      /**
       * @description The ids of the participants to fill in if the user bets on the same again; null for a prediction without a result. Not those
       *     who have left the wager, who have no account any more or whom the user has blocked. The guests only for the
       *     owner.
       */
      askAgain: number[] | null
      may: components['schemas']['Rights']
      /**
       * @description False for somebody who sees this as a member of a group. They can only read. If the group does not see the wager,
       *     nothing here says that there is one: no unit, no rounds, and only those people whose log is shared.
       */
      takesPart: boolean
      /** @description Those that see the wager. Whoever takes part sees all of them, others only their own. */
      groups: components['schemas']['SharedGroup'][]
      /** @description Those that see the log of the user */
      logGroups: components['schemas']['SharedGroup'][]
      /** @description Of other people, that the user sees in a group. The numbers are in `entries`. */
      logs: {
        /** @description The id of the participant */
        participant: number
        /** @description As that of the claim, but of this person */
        score: components['schemas']['Score'] | null
        /**
         * @description There are numbers that stay hidden until a round has started. Always false for somebody who does not see the
         *     wager, so that this does not tell of it.
         */
        waits: boolean
        /** @description Those of the user through which they see it */
        groups: components['schemas']['SharedGroup'][]
      }[]
      /** @description What stays of entries that were deleted from a shared log: for its owner, and for groups that saw the log before */
      deletedEntries: {
        /** @description The id of the participant */
        participant: number
        createdAt: components['schemas']['Time']
        madeAt: components['schemas']['MadeAt']
      }[]
      /** @description The public link, `/public/<token>`. Null if there is none, and for whoever takes no part */
      link: {
        token: string
        /** @description The notes can be read too */
        notes: boolean
        createdAt: components['schemas']['Time']
      } | null
    }
    /**
     * @description What anybody with the public link sees. People, outcomes and entries are numbered from 1. In a wager, only its numbers:
     *     what somebody has written down beside it is only for them.
     */
    PublicClaim: {
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      expectedOn: components['schemas']['ExpectedOn']
      editedAt: components['schemas']['Time'] | null
      editedMadeAt: components['schemas']['MadeAt']
      /** @description Null for a prediction */
      stakes: components['schemas']['Stakes'] | null
      outcomes: components['schemas']['Outcome'][]
      people: {
        id: number
        /**
         * @description The display name, or what a guest is called. Null for somebody who has only a username, which would tell
         *     who it is, and for a deleted account.
         */
        name: string | null
        /** @description Of a prediction with a result */
        score: components['schemas']['Score'] | null
      }[]
      entries: {
        id: number
        person: number
        round: number | null
        createdAt: components['schemas']['Time']
        madeAt: components['schemas']['MadeAt']
        probabilities: components['schemas']['Probabilities']
        /** @description Empty if the notes are not public */
        note: string
      }[]
      /** @description At most one; none for a prediction, or while it waits */
      rounds: {
        number: number
        createdAt: components['schemas']['Time']
        revealedAt: components['schemas']['Time']
        counts: boolean
        cancelledAt: components['schemas']['Time'] | null
        bets: {
          person: number
          maxBet: number
          brier: components['schemas']['Score'] | null
          payout: number | null
        }[]
      }[]
      /** @description It is to become a wager, and not everybody has answered. Then there are no people and no numbers. */
      waiting: boolean
      result: components['schemas']['Result'] | null
      /** @description Somebody has said what happened, and not all have agreed */
      proposed: boolean
      settlements: {
        from: number
        to: number
        amount: number
        receivedAt: components['schemas']['Time'] | null
      }[]
      /** @description The texts that were replaced since there is a link */
      versions: components['schemas']['OldText'][]
    }
    SharedGroup: {
      id: string
      name: components['schemas']['GroupName']
      /** @description How many there are */
      members: number
      /** @description Whether the user is one */
      member: boolean
      sharedAt: components['schemas']['Time']
    }
    /** @enum {string} */
    ProposalKind: 'result' | 'cancel' | 'change' | 'share' | 'link'
    NewText: {
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      /** @description The present ones in the same order, perhaps with other names */
      outcomes: components['schemas']['Outcome'][]
    }
    OldText: {
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      /** @description The names, in the order of the present outcomes */
      outcomes: components['schemas']['Label'][]
      replacedAt: components['schemas']['Time']
    }
    /**
     * @description It is accepted when all voters agree.
     *     Silence for 7 days is a yes, after a mail and a reminder. The exceptions are at `silentUntil`.
     *     A result: one no makes it disputed, until that person agrees or somebody makes a new proposal. Until it
     *     is decided, no round starts and no new numbers for one are taken.
     *     To cancel a round, to change the text or who sees the wager: one no is the end of it, and so is a proposed
     *     result.
     *     Whoever joins with the round that waits does not see that a round is to be cancelled.
     */
    Proposal: {
      id: number
      kind: components['schemas']['ProposalKind']
      /** @description The id of the participant; null if they have deleted the account */
      proposer: number | null
      createdAt: components['schemas']['Time']
      madeAt: components['schemas']['MadeAt']
      /**
       * @description All who have an account and a bet; to cancel a round, a bet in that one; for the other kinds, all with
       *     an account, also those who join with the round that waits
       */
      voters: {
        /** @description The id of the participant */
        participant: number
        /** @description Null without a vote */
        agrees: boolean | null
        /**
         * @description From then on, at the earliest, silence is a yes. Null after a vote, and if silence does
         *     not count: to cancel a round, for a correction, to count a round that has started after the result was
         *     known, and for a result, if the person has said no to one of this claim before.
         */
        silentUntil: components['schemas']['Time'] | null
      }[]
      /** @description Null for another kind */
      result: components['schemas']['ProposedResult'] | null
      /** @description The number of the round to cancel, null for another kind */
      round: number | null
      /** @description The new text, null for another kind */
      change: components['schemas']['NewText'] | null
      /** @description Null for another kind */
      share: {
        id: string
        name: components['schemas']['GroupName']
        /** @description How many there are */
        members: number
        /** @description Whether the user is one */
        member: boolean
        /** @description The group will not see the wager any more */
        withdraw: boolean
      } | null
      /** @description A public link. Null for another kind */
      link: {
        /** @description The notes can be read too */
        notes: boolean
      } | null
      /** @description All have to say yes until then. Null if silence is a yes, and for a result. */
      endsAt: components['schemas']['Time'] | null
    }
    ProposedResult: {
      /** @description The id of the outcome that happened, or null for "no valid result" */
      outcome: number | null
      knownOn: components['schemas']['KnownOn']
      knownAt: components['schemas']['Time']
      /** @description Also those count that have started after the result was known */
      allRounds: boolean
    }
    /**
     * @description The user who asks, somebody else with an account, a guest without one, or somebody who
     *     deleted theirs
     * @enum {unknown}
     */
    PersonKind: 'you' | 'account' | 'guest' | 'deleted'
    /**
     * @description The display name if there is one, else the username; what a guest is called; null for a deleted
     *     account
     */
    PersonName: string | null
    /** @description Null for a guest and for a deleted account. Only this one is unique. */
    PersonUsername: string | null
    /** @description 1 to 50 characters. The server joins spaces and removes what nobody can see. */
    GroupName: string
    /** @description Whether the user is an admin of the group */
    IsAdmin: boolean
    /** @description From the link. It works for several people, and never belongs into an address or a log. */
    GroupToken: string
    Group: {
      id: string
      name: components['schemas']['GroupName']
      admin: components['schemas']['IsAdmin']
      /** @description In the order of joining */
      members: {
        /** @description Stays the same while the person is in the group */
        id: number
        name: components['schemas']['PersonName']
        username: components['schemas']['PersonUsername']
        admin: boolean
        you: boolean
      }[]
      /** @description To join. Null if there is none that works, and for whoever is no admin. */
      link: {
        token: components['schemas']['GroupToken']
        expiresAt: components['schemas']['Time']
      } | null
      /** @description Who was invited and is not in the group, the oldest invitation first. Empty for whoever is no admin. */
      invited: {
        id: components['schemas']['InvitationId']
        /** @description For the link `/groups/join#<token>`, if it is for one person of whom only a name is known, and still works */
        token: string | null
        name: components['schemas']['PersonName']
        username: components['schemas']['PersonUsername']
        /** @description False after a no and after 7 days */
        open: boolean
        expiresAt: components['schemas']['Time']
      }[]
      /** @description All of which the group sees something, what was shared last comes first */
      shared: components['schemas']['SharedClaim'][]
      /** @description Predictions that somebody has taken back, the last one first */
      withdrawn: {
        name: components['schemas']['PersonName']
        username: components['schemas']['PersonUsername']
        sharedAt: components['schemas']['Time']
        withdrawnAt: components['schemas']['Time']
      }[]
    }
    /** @description One line in the list of a group. The numbers are in `GET /claims/{id}`. */
    SharedClaim: {
      id: string
      text: components['schemas']['ClaimText']
      expectedOn: components['schemas']['ExpectedOn']
      outcomes: components['schemas']['Outcome'][]
      result: components['schemas']['Result'] | null
      sharedAt: components['schemas']['Time']
      /** @description Whose log the group sees */
      logs: {
        participant: number
        kind: components['schemas']['PersonKind']
        name: string | null
        username: string | null
      }[]
      /** @description Null if the group does not see that there is one, or if there is none */
      wager: {
        people: components['schemas']['Party'][]
        stakes: components['schemas']['Stakes'] | null
        /** @description A round waits for people */
        waiting: boolean
        /** @description Somebody does not agree with a proposed result */
        disputed: boolean
        /** @description Empty before the start */
        bets: components['schemas']['PersonalBet'][]
      } | null
    }
    Person: {
      name: components['schemas']['PersonName']
      username: components['schemas']['PersonUsername']
    }
    Participant: {
      id: number
      kind: components['schemas']['PersonKind']
      name: components['schemas']['PersonName']
      username: components['schemas']['PersonUsername']
      /** @description When the person left the wager; null if they have not, or have come back */
      leftAt: components['schemas']['Time'] | null
    }
    Entry: {
      id: number
      /** @description The id of the participant */
      participant: number
      /** @description The number of the round it belongs to; null outside of one, or if the user does not see the wager */
      round: number | null
      createdAt: components['schemas']['Time']
      madeAt: components['schemas']['MadeAt']
      probabilities: components['schemas']['Probabilities']
      note: components['schemas']['Note']
      mayDelete: boolean
    }
    /**
     * @description Has not answered yet; does not take part
     * @enum {unknown}
     */
    InvitationState: 'waiting' | 'out'
    /**
     * @description A round starts as soon as nobody is missing. If there are fewer than two people then, it ends, and the claim
     *     is a prediction again.
     */
    WaitingRound: {
      number: number
      createdAt: components['schemas']['Time']
      /** @description Those who are ready */
      people: {
        /** @description The id of the participant */
        participant: number
        /** @description Null if it is hidden: all but the own one, and for the owner those of the guests */
        maxBet: components['schemas']['MaxBet'] | null
      }[]
      /** @description People who have not joined */
      invitations: components['schemas']['Invitation'][]
    }
    Invitation: {
      id: components['schemas']['InvitationId']
      /** @description The username or name as typed, or "Invited by email" for an old one */
      label: string
      /** @description How the person is called. The display name if the user may see it, or else the label */
      name: string
      state: components['schemas']['InvitationState']
      /** @description The label is a username. This person answers for themselves, for the others the owner can type the numbers */
      byUsername: boolean
      /** @description For the link `/join#<token>`. Only for whoever has invited, and only while it works */
      token: string | null
      /** @description Only for whoever has invited */
      expiresAt: components['schemas']['Time'] | null
    }
    /**
     * @description What `text` is: the username of somebody with an account, an email address, which is not stored,
     *     or only a name for a link that the user sends
     * @enum {string}
     */
    InvitationKind: 'username' | 'email' | 'link'
    NewInvitation: {
      kind: components['schemas']['InvitationKind']
      text: string
      /** @description Needed with an email address. All who take part see this name, and not the address */
      name?: string
    }
    InvitationId: number
    /** @description From the link. It works once, and never belongs into an address or a log. */
    InvitationToken: string
    /** @description The token of a link, or the id of an invitation from `/tasks` */
    Invited:
      | {
          token: components['schemas']['InvitationToken']
        }
      | {
          invitation: components['schemas']['InvitationId']
        }
    Offer: {
      /**
       * @description The other wagers in which the inviter has typed numbers under the name of this invitation. The user takes them over
       *     by joining. Null if there is none, and without a login.
       */
      guest: components['schemas']['GuestWagers'] | null
      /**
       * @description The inviter has typed the numbers of this person. The token is that of a guest now: see `/guests/lookup`. All
       *     other fields but the inviter are null.
       */
      answered: boolean
      inviter: components['schemas']['Person']
      /** @description The id of the claim if the user takes part already */
      joined: string | null
      /** @description Null without a login */
      claim: components['schemas']['OfferedClaim'] | null
    }
    /** @description What somebody sees before joining. The numbers and max bets of the others are hidden. */
    OfferedClaim: {
      text: components['schemas']['ClaimText']
      details: components['schemas']['Details']
      expectedOn: components['schemas']['ExpectedOn']
      stakes: components['schemas']['Stakes']
      outcomes: components['schemas']['Label'][]
      /** @description Those who take part */
      people: {
        kind: components['schemas']['PersonKind']
        name: components['schemas']['PersonName']
        username: components['schemas']['PersonUsername']
      }[]
      /** @description The names of others who have not joined yet, as in `Invitation` */
      invited: string[]
      /** @description Those that will see all of it too. Whoever joins agrees to that. */
      groups: {
        name: components['schemas']['GroupName']
        /** @description How many there are */
        members: number
        /** @description Whether the user is one */
        member: boolean
      }[]
      /** @description Stands for text, details, outcomes, unit and groups. It comes back when joining. */
      terms: string
    }
    Round: {
      number: number
      createdAt: components['schemas']['Time']
      /** @description Since then the bet counts, and everybody sees all numbers */
      revealedAt: components['schemas']['Time']
      /** @description False if it started after the result was known, or is cancelled. Then it has no scores and payouts. */
      counts: boolean
      /** @description When all with an account in it had agreed to cancel it, or null. It keeps its numbers. */
      cancelledAt: components['schemas']['Time'] | null
      /** @description The user can propose now that it is cancelled. If nobody else in it has an account, that cancels it. */
      mayCancel: boolean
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
    /**
     * @description Those that are received stay as they are when the result is corrected or a round is cancelled. The open ones
     *     are what is still to pay then, perhaps in the other direction.
     */
    Settlement: {
      id: number
      /** @description The id of the participant who pays */
      from: number
      /** @description The id of the participant who gets it */
      to: number
      /** @description In hundredths of the unit */
      amount: number
      /** @description Null until somebody has said that it is received */
      receivedAt: number | null
      /**
       * @description The user can mark it as received, or take that back. That is whoever gets it, or the owner for a guest. If
       *     the account is deleted, it is whoever pays, or the owner.
       */
      mayMark: boolean
    }
    /** @description An open payment that the user makes or gets */
    Payment: {
      /** @description Of the settlement */
      id: number
      claim: string
      text: string
      stakes: string
      /** @description False if the user has to pay */
      toGet: boolean
      /**
       * @description Of the other person
       * @enum {string}
       */
      kind: 'account' | 'guest' | 'deleted'
      name: string | null
      username: string | null
      /** @description In hundredths of the unit */
      amount: number
      /** @description As in Settlement */
      mayMark: boolean
    }
    /**
     * @description An open payment that only the user can mark as received, because they have made the wager and it goes to
     *     somebody without an account. They neither make nor get it.
     */
    PaymentOfOthers: {
      /** @description Of the settlement */
      id: number
      claim: string
      text: string
      stakes: string
      from: components['schemas']['Party']
      to: components['schemas']['Party']
      /** @description In hundredths of the unit */
      amount: number
    }
    Rankings: {
      /** @description The present one, in UTC */
      year: number
      thisYear: components['schemas']['RankingTables']
      allTime: components['schemas']['RankingTables']
    }
    RankingTables: {
      /**
       * @description The score is by how much the others with an account had the worse Brier score, on average over the rounds of
       *     a wager, and then over the wagers: from -2 to 2, more is better
       */
      wagers: components['schemas']['Ranking']
      /** @description The average personal Brier score: from 0 to 2, less is better */
      predictions: components['schemas']['Ranking']
    }
    Ranking: {
      /** @description Whoever has fewer has no rank */
      minimum: number
      /** @description Of all members, those with a rank first */
      places: {
        /** @description The id, as in `members` of the group */
        member: number
        name: string | null
        username: string | null
        you: boolean
        /** @description How many wagers or predictions count */
        count: number
        /** @description The same scores share one */
        rank: number | null
        /** @description In hundredths, as it is shown */
        score: number | null
      }[]
    }
    /** @description Somebody in a wager */
    Party: {
      kind: components['schemas']['PersonKind']
      name: string | null
      username: string | null
    }
    /** @description What somebody has said in a wager that has started, and what came of it */
    PersonalBet: {
      kind: components['schemas']['PersonKind']
      name: string | null
      username: string | null
      probabilities: number[]
      /** @description Of these numbers alone. Null without a valid result, or if the wager is cancelled */
      brier: number | null
      /** @description In hundredths of the unit. Null in the same cases */
      payout: number | null
    }
    /** @description In both lists, those of the newest results first */
    PaymentList: {
      payments: components['schemas']['Payment'][]
      forOthers: components['schemas']['PaymentOfOthers'][]
    }
    /** @description What the user may do with the claim */
    Rights: {
      addEntry: boolean
      /** @description Make a private copy in which the own log goes on */
      copy: boolean
      /** @description Make a wager of it */
      addRound: boolean
      /** @description Enter numbers for people without an account */
      addGuests: boolean
      edit: boolean
      /**
       * @description Text, details and the names of the outcomes. If only `edit` is true, others have agreed to
       *     them: only the expected day can change.
       */
      changeText: boolean
      /** @description Propose another text, details or names of the outcomes. The others have to agree */
      proposeChange: boolean
      /** @description Add or remove outcomes, not only rename them */
      changeOutcomes: boolean
      /** @description Set, change or clear it, without asking anybody */
      setResult: boolean
      /** @description Others have to agree. Also to correct a result, or instead of a disputed proposal */
      proposeResult: boolean
      delete: boolean
      /** @description Enter or replace the own numbers in the waiting round */
      answer: boolean
      /** @description Not take part in the waiting round */
      leaveRound: boolean
      /** @description Leave the whole wager */
      leave: boolean
      /** @description Invite, renew and withdraw invitations, see the links, and withdraw the round */
      manageRound: boolean
      /** @description At least two people are ready */
      startRound: boolean
      /** @description Let the groups that see the wager see the own log too */
      shareLog: boolean
      /** @description Let each own group see it */
      shareLogAnywhere: boolean
      /**
       * @description Propose that a group sees the wager, or not any more. If nobody else with an account takes part, that is
       *     done at once.
       */
      proposeShare: boolean
      /**
       * @description Propose a public link. If nobody else with an account takes part, there is one at once, and with one, this is
       *     about its notes.
       */
      proposeLink: boolean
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
      | 'group_full'
      | 'has_result'
      | 'has_round'
      | 'internal'
      | 'invalid_address'
      | 'invalid_input'
      | 'invalid_request'
      | 'invalid_display_name'
      | 'invalid_username'
      | 'invitation_over'
      | 'last_entry'
      | 'link_over'
      | 'mail_failed'
      | 'method_not_allowed'
      | 'needs_others'
      | 'not_allowed'
      | 'not_found'
      | 'not_logged_in'
      | 'other_account'
      | 'outcomes_fixed'
      | 'outdated_page'
      | 'payment_over'
      | 'proposal_over'
      | 'public_link_over'
      | 'result_proposed'
      | 'round_entry'
      | 'log_moved'
      | 'cancel_proposed'
      | 'change_proposed'
      | 'share_proposed'
      | 'wager_not_shared'
      | 'round_over'
      | 'round_waits'
      | 'takes_part'
      | 'too_few'
      | 'too_large'
      | 'own_guest'
      | 'too_many_groups'
      | 'too_many_invitations'
      | 'too_many_mails'
      | 'mail_refused'
      | 'too_many_names'
      | 'unavailable'
      | 'username_missing'
      | 'username_taken'
      | 'wrong_code'
  }
  responses: {
    /** @description The group as the user sees it, after the change */
    Group: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': components['schemas']['Group']
      }
    }
    /** @description All that the user can see */
    Pictures: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': {
          pictures: {
            username: string
            id: string
          }[]
        }
      }
    }
    /** @description People with an account */
    People: {
      headers: {
        [name: string]: unknown
      }
      content: {
        'application/json': {
          people: components['schemas']['Person'][]
        }
      }
    }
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
    GroupId: string
    /** @description The number of the round that waits */
    Round: number
    ProposalId: number
    /**
     * @description The version of the claim that the user has seen. What the request does depends on
     *     who else is missing, and a new round can have the number of one that was withdrawn.
     */
    SeenVersion: number
  }
  requestBodies: {
    GroupName: {
      content: {
        'application/json': {
          name: components['schemas']['GroupName']
        }
      }
    }
    /** @description The token of a link, or the id of an invitation from `/tasks` */
    InvitedToGroup: {
      content: {
        'application/json':
          | {
              token: components['schemas']['GroupToken']
            }
          | {
              invitation: components['schemas']['InvitationId']
            }
      }
    }
    GuestToken: {
      content: {
        'application/json': {
          /** @description From the link. It never belongs into an address or a log. */
          token: string
        }
      }
    }
    Stamp: {
      content: {
        'application/json': {
          key?: components['schemas']['ChangeKey']
          version?: components['schemas']['Version']
        }
      }
    }
  }
  headers: never
  pathItems: never
}
export type $defs = Record<string, never>
export type operations = Record<string, never>
