# Room Care: Stay Santa Rosa staff portal

Maintenance and housekeeping tickets, room inspections and an activity log for **Hotel E** and **Art House**.
It is built to live at a private address such as `staff.staysantarosa.com`. It is hidden from search engines, and every page needs a staff PIN.

## What's inside

| Path | What it is |
|---|---|
| `supabase/schema.sql` | Database tables, rooms, inspection checklist and the first manager login. RLS is disabled. |
| `middleware.js` | Sends anyone without a valid session to the PIN screen, for every page and every data request. |
| `app/api/*` | Server routes. These are the only code that talks to Supabase. The key never reaches the browser. |
| `components/engine.js` | The app interface: login, rooms, tickets, inspections, log, manager overview and staff. |
| `app/globals.css` | Styling copied from staysantarosa.com. |
| `next.config.js`, `public/robots.txt`, `app/layout.js` | Keep the site out of Google: a `noindex` header on every response, a `Disallow: /` robots file, and a robots meta tag. |

## Updating an existing install
- **Dec 23 update (Pace tracker):** run `supabase/migrations/009_pace_tracker.sql` once in the Supabase SQL Editor, then the separate `02_data.sql`. Never commit that data file: it holds revenue. Add `TRIPLESEAT_ICS_URL` in Vercel for live events.
- **Dec 14 update (Daily log notepad):** run `supabase/migrations/008_daily_notes.sql` once in the Supabase SQL Editor.
- **Nov 9 update (Linen):** run `supabase/migrations/006_daily_log_and_linen.sql` once in the Supabase SQL Editor, then deploy.
- **Oct 30 update (turnover inspection and inspection history):** run `supabase/migrations/003_turnover_inspection.sql`, then `supabase/migrations/004_inspection_history.sql`, once each in the Supabase SQL Editor. Then deploy the new code.
- **Oct 29 update (property tickets and the Maintenance hotel toggle):** run `supabase/migrations/002_property_areas.sql` once in the Supabase SQL Editor, then deploy the new code. A fresh install doesn't need this, because `schema.sql` already includes it.

## Setup (about 20 minutes)

### 1. Supabase
1. Create a Supabase project, or use an existing one.
2. Open `supabase/schema.sql`. Near the bottom, change the first manager's **name** (`'Daniel W.'`) and **PIN** (`'2580'`).
3. In Supabase, go to **SQL Editor**, open a new query, paste the whole file, and click **Run**.
4. Go to **Project Settings > API** and copy the **Project URL** and the **service_role** key. Do not use the anon key.

### 2. GitHub and Vercel
1. Push this folder to a new private GitHub repo.
2. In Vercel, choose **Add New > Project**, import the repo, and keep the framework as Next.js.
3. Before deploying, open **Environment Variables** and add these three:
   - `SUPABASE_URL`: the Project URL
   - `SUPABASE_SERVICE_ROLE_KEY`: the service_role key
   - `SESSION_SECRET`: a long random string. To make one, run `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

   Never add `NEXT_PUBLIC_` to any of these names. That prefix would send the value to the browser.
4. Click **Deploy**.

### 3. Domain
1. In the Vercel project, go to **Settings > Domains** and add `staff.staysantarosa.com`.
2. At your DNS provider, add the CNAME record that Vercel shows you.
3. Don't link to this address from the public site. Staff can save it to their phone's home screen.

### 4. First sign-in
1. Open the site, type your name exactly as it appears in `schema.sql` (capitals and periods don't matter), and enter your PIN.
2. Go to **Staff** and add everyone else, choosing a name, portal, hotel (or both) and a 4-digit PIN.

## Check that it's locked down
```bash
curl -sI https://staff.staysantarosa.com/login | grep -i x-robots   # expect: noindex, nofollow...
curl -s  https://staff.staysantarosa.com/api/state                  # expect: {"error":"Please sign in."}
curl -s  https://staff.staysantarosa.com/robots.txt                 # expect: Disallow: /
```

## How sign-in works
- There's one screen: **your name and a 4-digit PIN**. The account decides the portal and the hotel, and opens that person's dashboard: Overview for managers, Queue for Maintenance and Housekeeping, Rooms for Front Desk.
- **Remember my name on this device** is on by default. Next time, the screen says "Welcome back, Maria L." and only asks for the PIN, which signs in as soon as the 4th digit is entered. **Not you?** clears the saved name.
- Staff who work at both hotels open the hotel they used last.
- If a person has the same name and PIN in two portals, they're asked which dashboard to open.
- No staff names are shown before sign-in.
- Browsers and password managers don't save or fill in PINs. The 4th digit only signs in when someone actually types it, so signing out on a shared device never signs the last person back in.

## Maintenance on a phone
On a phone, Maintenance sees a single screen: the active tickets for the current hotel, urgent first, with the hotel toggle above. Opening a ticket gives two actions: **Post comment** and **Mark done**. Mark done also saves anything typed in the comment box. There's no accepting or assigning tickets, for any department. On a computer, Maintenance still has the full Queue, Rooms, Turnover and Log tabs.

## Turnover inspections
**Paused.** Hidden from every screen; past inspections stay in the database. To bring them back, set `INSPECTIONS = true` in `lib/constants.js`.

- The Turnover tab has 26 checks in four groups: **Linens & amenities** (robes, extra blanket, pillows, towels, hangers, hair dryer, iron, coffee, toiletries, remote), **Works & present**, **Clean** and **Damage**. Each check is marked OK, Issue or N/A, and an issue can have a short note.
- Inspections don't create tickets. File tickets from the Rooms page.
- **Who sees what:** Housekeeping, Maintenance and managers can record turnovers. Only **managers** can see the history, the issue details, the **Inspection issues** filter in the Log, and the **Recent inspection issues** panel on the Overview. The server enforces this. Other portals' logs only show "Turnover inspection completed".
- **History:** every completed sheet is saved item by item. Open it from the room panel (**Last 3 inspections**) or by tapping an inspection in the Log. The viewer flags anything that was OK on the previous sheet and is now an issue, which makes it easy to tell what went missing during a stay.
- **Storage:** only the latest **3** sheets per room are kept. Older ones are deleted automatically when a new one is submitted. Tickets that came from an old sheet are kept.
- **Edit the checklist** in Supabase under Table Editor > checklist_items. Set `active = false` to retire an item.

## Tickets: no accepting or assigning
Maintenance and Housekeeping work tickets with two actions: **comment** and **Mark done** (or **Reopen** a finished one). There's no "Take it", no assigning, and no Mine/Unassigned filters. Managers can still change status, priority, category, department and out-of-order on any ticket.

## Daily log (Front Desk and managers)
- Each day has Arrivals, Departures and Stayovers, then one large Notes box, followed by Guest Request, AM, PM and NA Summary. Text can be bold, italic, highlighted or bulleted (Cmd/Ctrl+B and +I work too). It saves on its own; the line at the bottom shows who saved last.
- Use the arrows or the date picker to open another day, including future days for reminders.
- Setup: run `supabase/migrations/008_daily_notes.sql` once in the Supabase SQL Editor.

## Linen inventory (managers only)
- The **Linen** tab rebuilds the "Standard Linen Inventory Week Master" spreadsheet. Weeks run Friday to Thursday, and everything saves automatically.
- **Rooms:** enter rooms to sell, departures and pickup for each day. Rooms serviced = departures + pickup.
- **Linen needed:** rooms serviced × par, for each item and day.
- **On hand and order estimate:**
  1. Enter departures for the Wednesday and Thursday before the week.
  2. Count what's on hand.
  3. The table works out what's left over, then the order estimate (the week's need minus what's left over).
- **New order:** enter quantities, or click **Fill from estimates**, to get the cost of each line and the total.
- **Item settings:** change each item's par, unit price and bundle size, or add or retire items. The starting values come from the spreadsheet.

## Pace tracker (managers only)
- **Pace** opens `/pace`: 2027 bookings against 2026 for both hotels, plus the events calendar.
- The page (`app/pace/route.js`) and its data (`app/api/pace/route.js`) both check for a manager login on the server.
- **Tripleseat events** sync from the live calendar feed whenever a manager opens the tracker, or with **Sync Tripleseat** on the Calendar tab. Set `TRIPLESEAT_ICS_URL` in Vercel to the feed address. Don't commit it: anyone with the address can read the calendar.
- **Emailed reports:** Once a week, Stayntouch emails Business on the Books to `pace@reports.staysantarosa.com`. Resend receives it and calls `/api/inbound/resend`, which checks the signature, sender, hotel and totals before saving. Set `RESEND_API_KEY` and `RESEND_WEBHOOK_SECRET` in Vercel and run `supabase/migrations/010_pace_imports.sql`. Nights a report leaves out keep their last known numbers.
- Unlike the other tables, every `pace_` table has row level security **on**. Leave it on.

## Linen
- Managers only. Built from the Standard Linen Inventory Week Master. Tables: `supabase/migrations/012_linen.sql`.
- Each week stores the pars it was ordered with, so changing Item settings doesn't rewrite past weeks.

## Room status
- Stayntouch emails its Room Status CSV every hour to `rooms@reports.staysantarosa.com`. The **Rooms** page shows the latest one together with open tickets.
- That report lists guests. `lib/roomStatus.js` reads the file in memory and keeps only fixed status words. Guest and housekeeper names are never saved, logged or shown. Keep it that way.
- On days no forecast covers, it also fills in **Departures** and **In house** on the Daily log (`014_nightly_counts.sql`). A typed number wins.
- **Forecast.** Stayntouch emails its 30-day Forecast CSV each night to the same address. It starts tomorrow and gives total arrivals, departures and occupied rooms, including reservations with no room yet. It fills the Daily log's three counts and everything Linen fills in; rooms to sell is all rooms minus occupied. **Past nights are fact:** a run for past dates updates yesterday (to catch same-day pickup) and fills nights that were never finalized. Older saved nights never change; email it to the same address or use **Upload report** on the Linen page.
- **Pace tracks 2027 only.** Reports for the next 365 days run into 2028; those nights are ignored (`YEAR` in `lib/pace/bob.js`, `TY` in `lib/pace/page.html`). Nights a report doesn't cover keep their last known numbers, and no upload can change a night before its own report date. Reservations By User is only read for 2026 arrivals.
- **Budget** (Pace > a hotel's menu > Budget, `016_pace_budget.sql`). Managers type or paste each month's 2027 budget. Rooms compare against what's on the books. Food and beverage, parking and misc come from Stayntouch's **Financial Transaction Revenue Summary Daily** CSV, emailed to `pace@` at 6 AM with the header on. It covers the day before (`lib/pace/revenue.js`); taxes and payments are skipped.
- **Finished nights in Pace.** Business on the Books starts the day it runs, so same-day bookings never reach it. The past forecast run saves each finished night's final rooms and revenue in `pace_actuals` (`015_pace_actuals.sql`), and Pace uses those for every report dated after that night.
- **Manager Daily Report.** Fills in the day the forecast skips. Only the Today column's arrivals, departures and occupancy are read (`lib/managerReport.js`), and they're saved to the date printed on the file. A report sent after midnight but before the night audit is dated yesterday, so today's or yesterday's file is accepted; older ones are turned away. It counts guests still due in or out, so the day's highest numbers are kept. Send it to the same address, early in the morning after the night audit. `lib/nights.js` lists which report fills which number. The file doesn't name its hotel, so `lib/forecast.js` works it out from the room count behind the occupancy percentages.
- Only the newest report per hotel is stored (`room_status`, from `supabase/migrations/011_room_status.sql`).

## English / Español
Every screen has an **English / Español** button (Mexican Spanish) in the header, and on the sign-in page. Each person's choice is remembered on their own device. Text that staff write, such as ticket descriptions and comments, isn't translated. To add or change a translation, edit `lib/i18n.js`.

## How the security works
- **PIN check.** PINs are stored as bcrypt hashes and checked on the server. After 5 wrong tries, that login is locked for 15 minutes. A manager can clear the lock by resetting the PIN.
- **Session.** A correct PIN sets a signed, HTTP-only cookie that lasts 12 hours, so staff sign in once per shift.
- **Every request is re-checked.** Each data request confirms the person's login is still active. Turning someone off in the Staff tab locks them out immediately.
- **Role checks on the server.** Maintenance and Housekeeping only receive their own department's tickets. Only managers can add staff or switch hotels.
- **RLS is disabled, as specified.** Instead, the schema removes all table access from Supabase's public `anon` and `authenticated` roles. Only the server key in Vercel can read or write.

## Everyday changes
- **Change the property areas.** In Supabase, go to **Table Editor > rooms** and filter `kind = area`. Rename, add or delete rows for each hotel, using `floor = 0` and `kind = area`. Only delete areas that have no tickets yet.
- **Hotel access is set per person.** On the Staff tab, the **Hotels** column shows "This hotel only" or "Both hotels", with **Add / Remove [hotel]** buttons. Staff only see the hotel toggle when they have access to both, and the server refuses a switch to a hotel they haven't been given. Managers always see every hotel. When you add someone, choose their hotel or "Both hotels". A PIN reset applies at every hotel the person can use.
- **Edit the inspection checklist.** In Supabase, go to **Table Editor > checklist_items**. Change labels or `sort`, or set `active = false` to retire an item. Changes appear in the app immediately.
- **Add a hotel.** Insert a row into `properties` and its rooms into `rooms`.
- **Hold staff accountable.** Every ticket, comment, status change and inspection is saved with the staff member and time, in `ticket_comments` and `activity_log`.

## Local development
```bash
cp .env.example .env.local   # fill in the three values
npm install
npm run dev                  # http://localhost:3000
```
