# Addresses: path, query or hash

What goes where in a URL of the site, why, and when to change it. Decided 2026-12-31.

| Part    | The server gets it | We use it for                                                                                |
| ------- | ------------------ | -------------------------------------------------------------------------------------------- |
| `/path` | yes                | Which page, and which claim or group: `/wagers/<id>`. The id gives no access: the login does |
| `?…`    | yes                | The state of a page, and ids that say what it starts with                                    |
| `#…`    | no                 | Secrets, and whatever somebody has written: data of a link, a search                         |

In the query:

- `?view=<part>`: the open part or form of a claim, a group, the account or a public page (`useView.ts`, `pageView.ts`). The first part is not in it.
- `/new?again=<id>`: the claim whose text the form starts with.
- `/join?invitation=<id>`, `/groups/join?invitation=<id>`: an invitation to an account. The number works only for that account.

In the hash:

- **Data of a link**: the calculator (`/wager#v=2&…`), "How sure are you?", `/save`, and `/new` with a result or a draft (`#draft=`).
- **Secrets**: the tokens of `/join`, `/guest`, `/groups/join`, the login and the links in mails. The page sends them in the body of a request.
- **The search of the table and the statistics** (`#is:open+tom`, `useQuery.ts`): it has names of people and words of claims.
- **A question of the FAQ** (`#faq=<id>`): a place on the page, and in the calculator it stands beside the data.

**The exception: `/public/<token>`.** Whoever has this link may read the claim and nothing else, and those who take part can end or
replace it at any time. A chat gets only what the server sends, so without the token in the path it could not show what the
link is about. The token can get into the log of a proxy. The page counter gets `/public` only.

## Is this good practice?

- **Secrets: yes.** The hash is in no server log, in no log of a proxy, and not in the `Referer`. The W3C TAG
  describes it in [Good Practices for Capability URLs](https://www.w3.org/2001/tag/doc/capability-urls/). It is no full protection:
  the hash is in the history of the browser, and every script on the page can read it. So there are no scripts of others
  on our pages, except for the page counter, which gets the path only (`scripts/tracking.ts`).
- **State of a page: yes.** The W3C TAG prefers the query for it since there is `history.pushState`
  ([Identifying Application State](https://www.w3.org/2001/tag/doc/IdentifyingApplicationState)).
- **The search in the hash is a deviation**, for privacy. A search page usually has it in the query.

## When to change it

- The search goes into the query if the server has to search or to build the page, or if it holds only fixed filters.
- Something moves from the query into the hash as soon as people can write into it, or if it gives access to something.
- A new page starts with `useView` for its parts. It does not make up a parameter of its own for that.

Never put into the path or the query: tokens (except the one above), codes, email addresses, what somebody predicts or bets, or what they search for.

Links and bookmarks live on. Until the end of 2026, the views, `again=` and `invitation=` were in the hash; the app still reads
that and corrects the address (`viewInAddress`, `againIn`, `linkInAddress`). Whoever moves something again also checks
`scripts/tracking.ts`, the login that returns to a page (`returnAddress.ts`), and `currentAddress` in `Site.tsx`, which
decides when a page starts anew.
