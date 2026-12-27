// Small CSV reader shared by the emailed report imports.
export function csv(t) {
  const R = []; let r = [], c = '', q = false; t = t.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (q) { if (x === '"') { if (t[i + 1] === '"') { c += '"'; i++; } else q = false; } else c += x; }
    else if (x === '"') q = true;
    else if (x === ',') { r.push(c); c = ''; }
    else if (x === '\n') { r.push(c); R.push(r); r = []; c = ''; }
    else if (x !== '\r') c += x;
  }
  if (c || r.length) { r.push(c); R.push(r); }
  return R;
}
export const iso = s => { const m = /(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(s || ''); return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null; };
export const held = m => Object.assign(new Error(m), { held: true });

// A file's layout for the server log, so a new report can be set up. Any word that isn't plain report vocabulary becomes *, so names can't show.
const WORDS = new Set(('DATE DATES DAY DAYS WEEK MONTH YEAR TODAY TOTAL TOTALS HOTEL CODE NAME REPORT GENERATED TIME FROM TO FORECAST FORECASTED ACTUAL HISTORY ROOM ROOMS RMS TYPE NIGHTS '
  + 'ARRIVAL ARRIVALS ARR DEPARTURE DEPARTURES DEP STAYOVER STAYOVERS STAY OVER OVERS IN OUT HOUSE INHOUSE CHECK CHECKED DUE EXPECTED OCCUPIED OCCUPANCY OCC VACANT AVAILABLE AVL SOLD SELL TO LEFT BOOKED '
  + 'OF ORDER SERVICE OOO OOS GROUP GROUPS BLOCK BLOCKS ALLOTMENT INDIVIDUAL TRANSIENT PICKED UP NOT RESERVATION RESERVATIONS NO SHOW SHOWS CANCELLED WALK INS ADULTS CHILDREN GUEST GUESTS COUNT PERSONS '
  + 'ADR REVENUE REV RVN REVPAR AVERAGE AVG RATE NET GROSS FOOD BEVERAGE OTHER PERCENT DEFINITE TENTATIVE DEDUCT NON COMP COMPLIMENTARY USE HOUSEKEEPING ART E AND THE PER BY ON BOOKS BUSINESS STATUS '
  + 'SUN MON TUE WED THU FRI SAT SUNDAY MONDAY TUESDAY WEDNESDAY THURSDAY FRIDAY SATURDAY JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC '
  + 'MANAGER MANAGERS DAILY LAST THIS PREVIOUS YESTERDAY TOMORROW CURRENT MTD YTD PTD LY VARIANCE DIFFERENCE BUDGET STATISTICS SUMMARY DESCRIPTION SECTION INVENTORY CAPACITY PHYSICAL SALEABLE SELLABLE '
  + 'BUSINESS HOUSE COUNT EARLY LATE EXTENDED STAYS DAYUSE CANCELLATIONS CANCELLATION CANCELLATIONS MADE WALKINS INHOUSE REMAINING PENDING CLEAN DIRTY INSPECTED EXCLUDING INCLUDING WITH WITHOUT MINUS LESS PLUS '
  + 'TAX TAXES PAYMENTS LEDGER DEPOSIT DEPOSITS BALANCE CASH CARD PARKING FEE FEES RESORT INCOME MINIBAR SPA RESTAURANT BAR AMOUNT VALUE NUMBER CHILDREN INFANTS VIP MEMBERS').split(' '));
export const outline = text => {
  const R = csv(text).filter(r => r.some(c => c.trim()));
  return `${R.length} rows\n` + R.slice(0, 90).map(r => r.slice(0, 40).map(c => c.trim().slice(0, 60).replace(/\p{L}+/gu, w => (WORDS.has(w.toUpperCase()) ? w : '*'))).join('|').slice(0, 300)).join('\n');
};
