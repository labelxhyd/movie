# Recce version 1: design

29 December 2026. Status: approved 29 December 2026. "Recce" is a working name.

Items marked **(my call)** were not stated by you or the client. Change any of them.

## 1. What we are building and why

A marketplace where property owners list places for film shoots, and film teams find a place by describing their scene, block the dates and pay. The platform earns a commission. The client wants a product of their own with real users, first in Telangana and Andhra Pradesh, then India, then abroad.

**Version 1 succeeds when** a real owner can list a place, admin can approve it, and a film team can find it, book it, pay and shoot, all without us touching the database.

**Not in version 1:** referral payouts, featured listings, photographer service, props, camera crew, assistants, manpower, live chat, searching by uploaded picture, mobile app. Section 11 shows how each one fits in later.

**What would make it a failure:** two teams booked on one date, a wrong payment amount, a private address or ownership document leaking, or AI search inventing facilities a place does not have.

## 2. Approaches considered

| Approach | Good | Not good |
|---|---|---|
| WordPress with plugins | Quick first pages, familiar | Booking rules, roles and money spread over many plugins |
| Laravel (PHP) | Strong admin tools, runs anywhere | Second language needed for a mobile app |
| **Next.js + TypeScript + MySQL (chosen by you, 29 Dec)** | One language for site, dashboards and later app. Runs on Hostinger | More to build at the start |

## 3. How it is put together

- One Next.js app holds the public site, the dashboards and the server code.
- MySQL database supplied with the Hostinger plan, reached through Drizzle, which needs no extra program on the server **(my call)**.
- Photos, videos and documents are saved in a folder outside the app, because Hostinger overwrites the app folder on every deploy. File code sits behind one module, so files can move to cloud storage later.
- Ownership documents are never given a public link. Admin opens them through a checked page.
- Timed jobs (expired holds, reminders) run from a Hostinger cron job. Date checks also ignore expired holds, so a late job can never cause a double booking.
- No live sockets or background workers, because Hostinger web and cloud plans do not support them. Alerts refresh when a page loads.

### Main code areas

| Area | Responsible for |
|---|---|
| accounts | Login, roles, managers and permissions |
| listings | Properties, photos, facilities, checks and approval |
| search | Filters, map and AI scene search |
| booking | Dates, holds, booking states and deadlines |
| money | Prices, payments, refunds, commission, payouts and the record of each |
| plans | Plans, trial and what each plan allows |
| messages | Email, SMS, WhatsApp and in-app alerts |
| admin | Approvals, settings and audit history |

## 4. People and permissions

One account can hold several roles, and the person switches between them.

| Action | Visitor | Signed-in user | Owner | Manager | Admin |
|---|---|---|---|---|---|
| Browse and search | Limited | By plan | By plan | By plan | Yes |
| Save places | No | Yes | Yes | Yes | No |
| Book | No | By plan | By plan | By plan | No |
| Add a property | No | Yes, becomes an owner | Own | No | No |
| Confirm a booking | No | No | Own | If owner allows | With a recorded reason |
| Change the calendar | No | No | Own | If owner allows | With a recorded reason |
| See earnings | No | No | Own | If owner allows | Yes |
| Bank details and ownership proof | No | No | Own | Never | Proof only |

Permissions are checked on the server for every request, not only hidden on the screen. Listing a property is always free and never needs a paid plan.

**Login:** email code and Google first. Mobile code is built, then switched on when the SMS provider and message templates are approved. Codes last 5 minutes, allow 5 tries and are rate limited. Admin accounts also need a second step **(my call)**.

## 5. Screens in version 1

- **Public:** home, search with map, place page, how it works, for owners, for film teams, plans, about, help, contact, policies.
- **Account:** sign in, code, create account, choose role, profile, language, alerts, delete account.
- **Film team:** scene finder, saved places, booking steps, my bookings (pending, upcoming, previous, closed, cancelled), booking page, my plan.
- **Owner:** dashboard, properties, add property in 6 steps with autosave, bookings, calendar, team, earnings, account.
- **Manager:** the owner screens, limited to assigned properties and granted permissions.
- **Admin:** dashboard, approvals, properties, users, bookings, payments and payouts, refunds and disputes, plans, settings, lists (genres, facilities, places), audit history.

Every screen has loading, empty, error and no-permission states.

## 6. Scene search

1. The person types a scene in their own words, up to 500 characters, in English, Telugu, Hindi or a mix.
2. Helper chips add detail: mood, time of day, weather and light, period, setting, building style, colours, textures, sounds and camera needs such as "long corridor" or "high ceiling".
3. AI (Claude Haiku) turns the text into tags from our own fixed list. It cannot create new tags.
4. The person sees the tags as chips and can remove or add any.
5. Our own code scores live properties against the tags and orders them.
6. Each result says why it matched and what is missing, using only details stored for that property. Unknown details say "not confirmed".

If AI is slow, fails or has no key, simple word matching takes over and the person still gets results. Searches are limited per person per day, and repeated searches reuse the earlier answer. No name, phone or email is sent to the AI service.

**Filters:** genre, kind of place, country, state, city, area, film language, style, budget, crew size, dates, equipment, facilities, and what the place allows (night shoots, loud sound, cooking, pets, smoke).

The map shows an approximate position only.

## 7. Booking

| State | Meaning | Next |
|---|---|---|
| Held | Dates kept for 15 minutes during checkout | Requested, or expired |
| Requested | Advance paid, waiting for owner | Confirmed, declined or timed out |
| Confirmed | Address and contact shown, balance due | Paid, or cancelled |
| Paid | Ready to shoot | Completed, or cancelled |
| Completed | Shoot over, 48 hours to report a problem | Closed, or disputed |
| Disputed | Payout stopped | Closed after admin decides |
| Closed | Owner paid, record kept | None |
| Declined, timed out, cancelled, expired | Dates open again, refund if due | None |

Rules:

- When dates are held, the database locks that property, checks for overlap, then saves. Two people pressing together cannot both succeed.
- Hourly, daily and night bookings all store a start and end time, so one overlap check covers them. Times follow the property's own time zone.
- If payment arrives after the hold ended, the booking continues when the dates are still free. If not, the full amount is refunded.
- Price, commission and refund rules are copied into the booking. Later changes do not affect it.
- Balance is due 3 days before the shoot **(my call)**. For a shoot sooner than that, the full amount is paid at the start.
- If the balance is not paid in time, both sides are told and admin decides **(my call)**.

## 8. Money

- Amounts are stored in the smallest unit (paise) with a currency, never as decimals.
- Every payment, refund and payout adds a line that cannot be edited or deleted.
- A payment counts only when the payment company confirms it to our server. Repeat messages from them are ignored safely.
- The payment company sits behind one module: test, Razorpay or Cashfree. Test money is clearly labelled and cannot run when the site is set to live.

Starting settings, all changeable in admin:

| Setting | Start value | Source |
|---|---|---|
| Advance to block dates | 30% | Project document, not confirmed |
| Commission, taken from the owner | 10% | Project document, not confirmed |
| Owner's time to confirm | 24 hours | Project document, not confirmed |
| Refund 15 or more days before | 100% | Project document, not confirmed |
| Refund 7 to 14 days before | 50% | Project document, not confirmed |
| Refund under 7 days | 0% | Project document, not confirmed |
| Film team cancels before the owner confirms | 100% | Project document, not confirmed |
| Owner declines or cancels | 100% | Project document, not confirmed |

Money that is not refunded goes to the owner after commission, as the project document suggests.

GST and invoice wording need an accountant before live payments.

**If split payments are not approved in time:** launch search and booking requests first, and switch live payments on after approval. We do not collect owners' money into an ordinary account.

## 9. Plans

Plans are records admin can edit: name, price, period, trial days and what is allowed. Version 1 starts with:

| | Free | Starter | Premium |
|---|---|---|---|
| Results per search | 6 | All | All |
| Scene searches per day **(my call)** | 3 | 20 | 100 |
| All filters and full details | No | Yes | Yes |
| Booking | Yes **(my call)** | Yes | Yes |
| Price | ₹0 | ₹499 a month with a 7-day trial, or ₹4,999 a year | Client to decide |

The client's papers describe one paid plan, with monthly and annual prices. I use it as Starter. Premium is the higher tier you asked for, and stays hidden until it has a price.

The client's flow says booking needs a paid plan. I recommend leaving booking open to everyone at launch, because commission is the main income and there will be few places at first. It is one switch in admin, so the client can decide.

A 6-result limit and hidden details also slow early growth. Both are plan settings too.

## 10. Look, languages and screen sizes

- Style follows brand24.com: white background, soft green tint `#F6FBFA`, ink `#22272A`, mint `#00EF88` buttons with dark text, Inter font, rounded buttons. Our own logo, layout and wording.
- Large cinematic photos carry the film feeling. The scene finder uses a dark band.
- Mint is too light for text on white, so green text and links use `#00784A` **(my call)**.
- Telugu and Hindi text uses Noto Sans.
- Layouts work from 320 px phones to wide desktops. Phones get bottom navigation. Admin is made for desktop first but works on a phone.
- All interface text sits in language files from the first day. English is complete in version 1. Telugu and Hindi follow after a native speaker checks them.
- Pages meet WCAG AA for contrast, keyboard use and labels.

## 11. Later features and where they fit

| Later | How it fits |
|---|---|
| Set props, camera crew, assistants, manpower | A listing has a type. New types reuse search, calendar, booking and money |
| Add-ons to a booking | Bookings already hold separate price lines |
| Referrals | Accounts already keep who invited them. Rewards add lines to the money record |
| Featured listings, photographer visits | New paid items through the same payment module |
| More countries | Properties already hold country, currency and time zone |
| Picture search | Same tags, taken from a picture |
| Mobile app | Uses the same server code |
| Live chat | Needs a Hostinger VPS or a chat service |

## 12. Build order

Each stage goes to the temporary Hostinger address, so the client can open it.

1. **Base:** project, database, design style, login, roles, first deploy.
2. **Owners and admin:** add a property, photos, checks, approval.
3. **Search:** home, filters, map, place page, scene search.
4. **Booking with test money:** calendar, holds, owner and manager confirmation, balance, cancel.
5. **Plans and care:** plans, refunds, disputes, alerts, settings, policies.
6. **Going live:** real domain, live payments, security check, backups tested.

## 13. Testing

- Automatic tests for prices, refunds, booking states, permissions and two people booking at once.
- Full browser runs of the owner, film team, manager and admin journeys on phone and desktop sizes.
- A stage is finished only when its tests pass and it works on the temporary address.

## 14. Safety

- Secrets live only in Hostinger settings, never in GitHub.
- The repository is private.
- The temporary site asks search engines not to list it.
- Pull request previews on Hostinger must not use the live database.
- Uploads are checked for type and size. Location data inside photos is removed, so a photo cannot reveal a private address.
- Database and uploads are backed up daily, and restoring is tested before going live.
- Accounts with open bookings, payouts or disputes cannot be deleted until those are finished.

## 15. Decisions still open with the client

None of these stop stages 1 to 3.

| Decision | Needed before |
|---|---|
| Final name: FYL or Recce | Stage 6 |
| Premium price and what it adds | Stage 5 |
| Money settings in section 8 | Stage 4 |
| Does booking need a paid plan? | Stage 5 |
| Launch month for the 10th and 24th | Now, for planning |
| Payment company approval | Stage 6, apply now |
| Terms, privacy and refund policy, checked by a lawyer | Stage 6 |

## Update, 29 December 2026: places and scene search moved up

The client list now fills the site from the first version, so search came before booking.

- 472 places from the client's CSV (cleaned from 17,689 rows). Phone, email, address and rating are left out. Positions are rounded to about 1 km.
- Places are shown as "owner has not joined yet" and cannot be booked. An admin can hide any place, with a reason that is recorded.
- Photos are samples from Unsplash, except 18 landmarks with credited Wikimedia Commons photos of the place itself.
- Scenes are read by a built-in word list in English, Telugu and Hindi. Claude can read them instead when a key is set.
- On 36 new scenes never used for tuning, the first result was a suitable kind of place 32 times (first run, word list only).
- Still to come: owners adding or claiming places, availability, holds, booking, payments, messages, other languages for the site text.
