# Addresses: path, query or hash

What goes where in a URL of the site, why, and when to change it. Decided 2026-12-31.

| Part    | The server gets it | We use it for                                                                                |
| ------- | ------------------ | -------------------------------------------------------------------------------------------- |
| `/path` | yes                | Which page, and which claim or group: `/wagers/<id>`. The id gives no access: the login does |
| `?…`    | yes                | Nothing                                                                                      |
| `#…`    | no                 | Data of a link, secrets, and the state of a page                                             |

The three uses of the hash:

1. **All data of a link**: the calculator (`/wager#v=2&…`), "How sure are you?" and `/save`. The server must not get it.
2. **Secrets**: `/join`, `/guest`, `/public`, `/groups/join`, the links in mails. The page sends the token in the body of a request.
3. **State of a page**: the open part or form (`#details`, `#update`, see `useHashView.ts`), and the search of the table (`useQuery.ts`).

## Is this good practice?

- **Secrets and data: yes.** The hash is in no server log, in no log of a proxy, and not in the `Referer`. The W3C TAG
  describes it in [Good Practices for Capability URLs](https://www.w3.org/2001/tag/doc/capability-urls/). It is no full protection:
  the hash is in the history of the browser, and every script on the page can read it. So there are no scripts of others
  on our pages, and analytics gets the path only (`scripts/tracking.ts`).
- **State of a page: usually it is the query.** The W3C TAG prefers it to the hash since there is `history.pushState`
  ([Identifying Application State](https://www.w3.org/2001/tag/doc/IdentifyingApplicationState)). Its main advantages
  come from a server that renders the state, or from search engines. We have neither: the server sends the same file for every page.
  The hash has small advantages here: what somebody searches for stays on the device, and the service worker needs one
  entry for each page. So this is a deviation on purpose, and not worth a change by itself.

## When to change it

Use the **query** for the state of a page if one of these is true:

- The server has to know it: a page rendered there, a preview for chats that depends on it, a redirect.
- Search engines have to find the states as pages of their own.
- One page needs several independent values, for example an open part and a filter. The hash holds one thing here. (A
  format like that of the calculator, `#a=1&b=2`, also works.)
- The page needs its hash for a secret or for data, and its state must survive a reload. Today, `/public` does
  not keep which part is open for this reason.
- A real anchor (a jump to a heading) is needed on the same page.

Never put into the path or the query: tokens, codes, email addresses, what somebody predicts or bets, or what they search for.

If page state moves to the query, keep on reading the old hash: people have links and bookmarks. Check the service worker
(which address it looks up), `scripts/tracking.ts`, the login that returns to a page (`returnAddress.ts`), and
`Site.tsx` (`currentAddress`), which decides when a page starts anew.
