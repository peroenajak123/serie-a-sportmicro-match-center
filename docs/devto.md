A football match center has a deceptively small first step: fetch the right data and put it somewhere readable. The harder part is making the path from an API call to a useful screen clear enough that another developer can extend it.

That was the goal behind this Serie A example: use Next.js, React, TypeScript, and Sportmicro data to sketch a match-center flow without hiding the integration behind a large framework. The project is deliberately small, which makes its choices—and a few important gaps in the current wiring—easy to inspect.

[View the repository](https://github.com/peroenajak123/serie-a-sportmicro-match-center)

## Start with the data a match center needs

I approached the page around two useful slices of football data: the teams in a league and the matches for a particular date and league. The home page requests both, then renders a simple list for each. That gives the example a concrete job: connect league and date inputs to API data and show the result in a browser.

The current page uses an example league ID and a fixed date:

```tsx
const leagueId = '123'; // Example league ID
const date = '2023-10-01'; // Example date
```

Those values make the flow visible, but they are not a league-selection or date-navigation feature. For a real match center, I would make them inputs or derive them from the route, so a reader could choose what to inspect. Keeping the initial example fixed is a useful way to focus on the data-access path before adding interaction.

The screen is intentionally plain: it shows team names, then matchups and dates. It does not currently include a rich score display, standings, or match detail views. That narrower scope is helpful when learning the basics: there is a direct relationship between the response data and what the page displays.

## Keep the API calls in one place

The repository separates the page from a small data-access module, `src/SportmicroClient.ts`. The module defines an Axios client with the football API base URL and an Authorization header that reads `SPORTMICRO_API_KEY` from the environment. It also exports functions for retrieving teams and matches.

That separation is a sensible starting point. A page can ask for “teams by league” rather than constructing a request itself, while the client module is the natural place to handle API-specific request details and error propagation.

The two functions use different request styles, though, and that difference matters:

```ts
const response = await axios.get(`/teams-by-league?league_id=eq.${leagueId}`);
```

The teams function calls the imported Axios instance directly. The matches function instead calls `SportmicroClient.get(...)`, which uses the configured base URL and Authorization header. In other words, the reusable client is set up, but the teams request does not use it. The test for teams also expects the relative request path, so this is not just a formatting difference.

If both requests are meant to go through the configured Sportmicro client, I would change the teams function to call `SportmicroClient.get(...)` as well, then update its test to check that client call. That would make the base URL and authentication behavior consistent. Until that is done, the repository does not establish that the teams request is being sent to the same configured API as the matches request.

This is a useful integration lesson: creating a configured client is only half the job. Every request function needs to use it, and tests should make that boundary explicit.

## Follow the page’s request flow

The home page uses React state for `teams` and `matches`, initializing each to an empty array. In a `useEffect`, it calls `fetchTeamsByLeague` and then `fetchMatchesByDate`, and stores both responses in state. The lists are rendered by mapping over those arrays.

The sequence is easy to read, but the calls appear independent: the matches request needs the date and league ID, not the teams response. A future revision could use `Promise.all` to request both at the same time and update state after both resolve. That would be a code-organization improvement, not a performance claim; the repository provides no timing or outcome data.

The effect has one `try`/`catch` around both requests. If either rejects, the page logs an error and does not update either piece of state. That is adequate for a compact example, but it leaves the user with no visible explanation. The empty arrays keep the lists renderable, yet the current page does not distinguish “still loading,” “no results,” and “request failed.”

The README describes loading states, empty states, and API error handling as project features. In the supplied page, however, the visible error path is a `console.error`, and there are no explicit loading or empty-state messages. I would treat those as next UI tasks rather than assume they are already implemented.

## A compact project map

The supplied repository is small enough to understand without navigating a large component tree:

```text
.
├── .env.example
├── package.json
├── README.md
└── src
    ├── SportmicroClient.ts
    ├── pages
    │   └── index.tsx
    └── __tests__
        └── SportmicroClient.test.ts
```

`src/pages/index.tsx` is the home page, and `src/SportmicroClient.ts` holds the data-access functions. The test file uses Jest to mock Axios. It checks the teams function’s returned data and verifies that a rejected request is rethrown. This is a helpful baseline: it tests both a normal result and the error contract without depending on a live API response.

The test coverage is deliberately narrow. It does not verify the matches request, the configured client’s base URL or authorization header, or what the page renders for loading and failure states. Those would be useful additions as the example grows.

## Local setup and an important boundary

The README documents a straightforward local setup: install dependencies with `npm install`, create a root `.env` file with `SPORTMICRO_API_KEY`, and start the Next.js development server with `npm run dev`. The available scripts also include `npm run build`, `npm start`, and `npm test`.

The API key deserves special attention when using that setup. The page starts its requests inside `useEffect`, which runs in the browser. In Next.js, a private environment variable such as `SPORTMICRO_API_KEY` is not generally exposed to browser code. Since the module that reads it is imported by the page, the current arrangement needs an explicit execution-boundary check; a browser-side request may not have the credential available.

I would not address that by making the key public. A sensible next step is to put Sportmicro requests behind a server-side boundary, then have the page call that boundary. The supplied tree does not show an API route for this, so it should be considered a future architectural change, not an existing feature.

There is a related point to verify for the teams call: it uses bare `axios.get` with a relative path, rather than the configured client with the Sportmicro base URL. Between that mismatch and the environment-variable boundary, the repository is best read as a practical integration sketch—not proof that both requests are currently authenticated and working end to end.

## Design constraints considered

The repository does not document a specific incident or failed implementation, so I would not describe one. The visible constraints are still worth making explicit.

First, a match-center page depends on predictable request behavior. A shared client helps centralize that behavior, but only if every data function uses it. Second, UI state should communicate what the data request is doing. Empty arrays are convenient defaults, but they cannot tell a visitor whether data is pending, absent, or unavailable. Third, credentials need to stay on the server side rather than becoming a browser concern.

There is also a scope trade-off in using fixed example inputs. They keep the first screen and request flow simple, but they limit the page to one league ID and one date. Adding controls would make the example more useful, while also introducing input validation and additional UI state. I would add that only after the API boundary and response handling are clear.

## What I would improve next

I would take the next steps in this order:

1. **Unify the request path.** Route both exported functions through `SportmicroClient`, and test the request configuration and error behavior for each.
2. **Move credentialed requests server-side.** Keep the API key out of browser code and make the boundary between the page and Sportmicro explicit.
3. **Represent request state in the UI.** Add visible loading, empty, and error messages rather than relying on the console and initially empty arrays.
4. **Make the page inputs useful.** Replace the fixed league and date with user-selectable or route-derived values.
5. **Check response assumptions.** The page reads fields such as `team.name`, `match.home_team`, `match.away_team`, and `match.date`. Tests or fixtures for those shapes would make that contract clearer.

These are proposals, not claims about current behavior. The existing tests demonstrate a small but valuable habit: keep API behavior testable with a mocked HTTP client. Extending that habit to the match request and page states would improve confidence without requiring a live API in every test run.

The central takeaway is that a match center is not just a list rendered from JSON. Its reliability depends on where requests run, whether every call uses the same configuration, and whether the interface communicates what happened. This project is a compact place to examine those decisions while working with [Sportmicro](https://sportmicro.com). Start with the data path, make the credential boundary explicit, and then let the UI grow around behavior you can test.
