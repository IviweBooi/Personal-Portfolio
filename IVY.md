# Ivy’s optional Gemini replies

Ivy starts locally and can answer questions without a key. The optional Gemini integration writes short answers from selected public portfolio facts for an adult professional audience. The server checks topic IDs, source vocabulary and response structure. These checks cannot establish semantic accuracy. Gemini interprets screened questions with up to three recent exchanges. It cannot call tools.

## Private preview

1. Use Node 22 or later and run `npm ci` after cloning. This workspace already has the dependencies.
2. In [AI Studio](https://aistudio.google.com/api-keys) create a dedicated project without Cloud Billing. Confirm Free tier and check the [model limits](https://aistudio.google.com/rate-limits). Use a Gemini-only authorization key. Never enter it into a web chat, source file or command line.
3. From this directory run `npm run ivy`, or open the supplied Start-Ivy.command launcher on this Mac. Confirm the conditions and enter the key at the hidden prompt. The key lasts for the server session. It is not written to a file by the launcher.
4. Open <http://127.0.0.1:8787>, click Ivy and ask a question directly. Ask “Compare his React and data engineering projects”. A generated answer carries a Written by Gemini label. A local response is not evidence of a successful Gemini call. Stop the preview with Control-C.
5. Run `npm test` for offline tests. Run `npm run build` for the static site. Opening index.html directly uses only local matching.

## Netlify activation

Keep AI off until the project owner checks [Google’s terms](https://ai.google.dev/gemini-api/terms), account eligibility, hosting quotas and an adult professional audience. Do not enable for a site likely to be used by minors. The hosted chat explains eligibility before sending and allows local-only answers. Self-confirmation does not verify age. The server restricts hosted use to Netlify’s South Africa country signal and the exact production origin. When in doubt keep the public site in local mode. The local preview relies on the operator’s own location confirmation.

Use Functions-scoped secrets in Netlify, never the site folder. Set IVY_GEMINI_KEY to the restricted authorization key and IVY_RATE_SECRET to a separate random value of at least 32 bytes. IVY_ENABLED must equal free-only to enable the function. Redeploy after changing these settings. To stop calls, remove IVY_ENABLED and redeploy, or revoke the key immediately. The flag is an operator confirmation, not a billing check. Never link billing. Review the deploy logs for successful registration of the rate limit and confirm the Blobs allowance. Protect the Netlify account from credit overages separately.

The browser screens the current question, substitutes a neutral reference for the owner’s name and keeps the last three screened exchanges in memory. The server repeats the screening and verifies signed turns, which expire after 30 minutes. Google receives the screened text, prior exchanges and curated portfolio facts. No visitor IP is forwarded by the app. Filtering cannot guarantee detection of all personal details. Do not share sensitive material. Reset clears browser context and does not erase provider records. Meeting, résumé and contact questions bypass Gemini. The host receives standard request metadata. Google may review or retain unpaid inputs under its terms. A single private Netlify Blobs record holds daily salted IP digests, counts and last request times. The first reservation on a new UTC day replaces the previous record. Delete the store when retiring the feature. No raw chat logs or provider errors are stored by the app. The preview keeps a counter under .local and the hosted ledger is separate.

The loopback preview allows 100 requests per UTC day, 12 per UTC minute and a one-second gap, subject to the Google project quota. The local counter includes earlier requests and failed attempts.

On the public site, a five-second per-IP gap, six calls daily per IP, four per UTC minute globally and forty per UTC day globally limit model requests. A Netlify edge limit additionally throttles requests by IP. These are self-imposed limits, not Google entitlements. Attackers can still exhaust shared capacity. The model is fixed to gemini-3.5-flash-lite with no automatic retry, other model or paid fallback. Rate failures and unavailable services leave local matching available. The browser displays checked plain text with site-controlled source links and visitors choose any resulting link themselves.

## Meeting requests

Only the production portfolio sends reviewed requests to Netlify Forms. Keep HTML form detection enabled and the ivy-meeting submission email notification pointed at booiiviwe4394@gmail.com. Other origins only preview the form. The honeypot and Netlify spam screening are separate from chat limits. Anyone can submit a public form, so treat the contents and reply address as unverified. Review requests in Netlify Forms, including spam if needed. Remove personal data from Forms and email when no longer needed. Chat reset does not delete submissions. No calendar slot is reserved.
