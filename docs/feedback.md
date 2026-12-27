# Reader feedback

A reader can report a wrong figure, ask for a country, report a fault or suggest something. The message becomes an issue in a private GitHub repository. **Nothing is set up yet**: until the steps below are done, the form says that sending is not connected. What the form and the server share is in `src/lib/feedback.ts`; the server is `functions/`.

## What is sent and kept
| Sent by the form | Kept in the issue |
|---|---|
| kind of message, country, place on the site | yes |
| the note | yes, with e-mail addresses and clear phone numbers (rule below) replaced by `[removed]` |
| source link, if given | yes, without the part after `#` and without the query parts named `name`, `phone`, `tel`, `email`, `mail`, `user`, `token`, `key`, `password` or `session` (any capitals); a link with a user name, password or e-mail address, however encoded, is refused |
| the robot check's one-time answer | no |

There is no field for a name or an address, and no other field is accepted. The form says: "Anonymous note — please leave out names or contact details." and, in small print, "No cookies stored · Spam check by Cloudflare." The server reads no IP address, browser name, cookie or referring page, sets no cookie and writes no log.

A number in the note is removed only when it is clearly a phone number:
- it starts with `+` or `00` and has 8 to 15 digits;
- it starts with a single `0`, has 9 to 12 digits, is grouped as phone numbers are, and has no dot or comma (the French `06.12.34.56.78` is the one exception);
- its area code is in brackets, as in `(020) 7946 0000` or `(555) 201-2019`.

Numbers inside a web address are left alone. The rule errs towards keeping statistics, so some phone numbers stay, for example `555-123-4567` or a ten-digit number without a leading `0`. It can also take a long figure or code that happens to be written like a phone number. It is a safety net, not a promise: a name typed into the note stays, and reaches the issue.

## What Cloudflare sees for a moment
Cloudflare hosts the site, so like any host it receives each request with the reader's IP address and browser details. Its robot check (Turnstile) runs in the reader's browser once the form is open, and sees the same plus signals from the browser. Our code passes only the check's one-time answer back to Cloudflare, never the IP address. GitHub receives the issue from Cloudflare's servers, not from the reader.

The limit is 10 messages a minute, counted under one name for everyone, so no reader has to be told apart. Cloudflare counts it separately in each of its locations. Only messages that passed the robot check count. One person can still use it up for others near them; they are told the form is busy. There is **no daily cap**: within the limit, messages keep being filed for as long as they pass the robot check.

## Set up (later, after maintainer approval)
1. Create a **private** repository for the messages, for example `rav-hada/starting-out-atlas-triage`, with Issues on.
2. In it, create the labels `feedback`, `data_error`, `country_request`, `ui_bug` and `idea`.
3. Create a fine-grained personal access token: that repository only, permission **Issues: read and write**, nothing else. Give it an end date and note it.
4. In the Cloudflare dashboard, add a Turnstile widget for the site's host name. Leave **pre-clearance off**, so it sets no cookie.
5. Build the site with the widget's site key, which is public: `PUBLIC_TURNSTILE_SITE_KEY=... npm run build`.
   The form that readers see is `src/components/Feedback.tsx`; without the key it loads nothing from Cloudflare.
6. Store the three private values, each typed when asked and never written into a file in the repository:
   ```
   npx wrangler secret put GITHUB_TRIAGE_TOKEN
   npx wrangler secret put GITHUB_TRIAGE_REPO        # e.g. rav-hada/starting-out-atlas-triage
   npx wrangler secret put TURNSTILE_SECRET_KEY
   ```
7. Keep logs off: `observability` and `logpush` stay `false` in `wrangler.jsonc`, and no Logpush job or tail worker is added in the dashboard.
8. After deploying, send one message and check that the issue arrives with its labels.

## Try it on your own computer
Cloudflare publishes test keys that always pass: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA`. With a test secret the server does not check the widget's action or host name, so **never use one on the public site**.

1. `PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build`
2. Put the three values in a file named `.env` (git ignores it):
   ```
   TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA
   GITHUB_TRIAGE_REPO=<owner>/<a throwaway private repository>
   GITHUB_TRIAGE_TOKEN=<a token for that repository only>
   ```
3. `npx wrangler dev`, then open the address it prints. A message sent this way creates a real issue. Without the token the form answers "not connected".

`npm run dev` and `npm run preview` serve the pages only, without the function. The tests (`tests/site/feedback-api.test.ts`) use stand-ins and call neither service.

## After triage
Delete an issue once it has been dealt with (Issue, "Delete issue"; needs admin rights on the repository). Closing keeps the text. Do not copy a reader's note into a public place. Whoever watches the private repository is sent one e-mail for every issue (GitHub's default for your own new repository), so set the watch setting as you want it, and delete those mails too.
