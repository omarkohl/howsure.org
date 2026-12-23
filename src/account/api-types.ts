/** From server/openapi.yaml, written by `make api-types`. Do not edit. */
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
            'application/json': components['schemas']['LoginStarted']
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
      header?: never
      path?: never
      cookie?: never
    }
    get?: never
    put?: never
    /** Log out on this device, or on all */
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
    /** Choose the username, once */
    patch: {
      parameters: {
        query?: never
        header?: never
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
}
export type webhooks = Record<string, never>
export interface components {
  schemas: {
    LoginStarted: {
      /** @description The code from the mail works only together with this id */
      confirmation: string
    }
    /** @description The code with its id, or the token from the link */
    LoginConfirmation:
      | {
          confirmation: string
          code: string
        }
      | {
          token: string
        }
    Me: {
      /** @description Null until it is chosen, after the first login */
      username: string | null
      email: string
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
      | 'confirmation_over'
      | 'cross_origin'
      | 'internal'
      | 'invalid_address'
      | 'invalid_request'
      | 'invalid_username'
      | 'mail_failed'
      | 'method_not_allowed'
      | 'not_found'
      | 'not_logged_in'
      | 'too_large'
      | 'too_many_mails'
      | 'unavailable'
      | 'username_chosen'
      | 'username_taken'
      | 'wrong_code'
  }
  responses: {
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
  parameters: never
  requestBodies: never
  headers: never
  pathItems: never
}
export type $defs = Record<string, never>
export type operations = Record<string, never>
