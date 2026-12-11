// The demo's calendars and events: March 2027 in detail, a few events in
// every other month so the year view has something to show. The clock is
// fixed (Wednesday 10 March 2027, 10:24) so screenshots never drift.

export const NOW = new Date(2027, 2, 10, 10, 24);

export const CALENDARS = [
  { id: "work", name: "Work", tag: "sky", account: "Work" },
  { id: "home", name: "Home", tag: "sage", account: "Personal" },
  { id: "family", name: "Family", tag: "coral", account: "Personal" },
  { id: "fitness", name: "Fitness", tag: "amber", account: "Personal" },
  { id: "travel", name: "Travel", tag: "violet", account: "Personal" },
  { id: "holidays", name: "Holidays", tag: "teal", account: "Subscribed" },
];

export const TAGS = ["sky", "sage", "coral", "amber", "violet", "teal"];

const d = (m, day, h = 0, min = 0) => new Date(2027, m, day, h, min);

let n = 0;
const ev = (title, cal, start, end, more = {}) => ({ id: more.id ?? `e${++n}`, title, cal, start, end, allDay: false, place: "", notes: "", invitees: [], alert: 10, ...more });

export function seedEvents() {
  n = 0;
  const out = [];
  // Standup: every weekday in March, one series.
  for (let day = 1; day <= 31; day++) {
    const dow = d(2, day).getDay();
    if (dow === 0 || dow === 6) continue;
    out.push(ev("Standup", "work", d(2, day, 9), d(2, day, 9, 15), { id: `standup-${day}`, series: "standup", place: "Video call", alert: 5 }));
  }
  // Yoga: Mondays and Thursdays, one series.
  for (let day = 1; day <= 31; day++) {
    const dow = d(2, day).getDay();
    if (dow === 1 || dow === 4) out.push(ev("Yoga", "fitness", d(2, day, 18), d(2, day, 19), { id: `yoga-${day}`, series: "yoga", place: "Northside studio" }));
  }
  out.push(
    ev("Design review", "work", d(2, 9, 14), d(2, 9, 15), { id: "design-review", place: "Studio B", invitees: ["Priya Raman", "Sam Okafor", "Lee Ward"], notes: "Bring the month view comps and the high-contrast pass." }),
    ev("Lunch with Sam", "family", d(2, 10, 12, 30), d(2, 10, 13, 30), { id: "lunch-sam", place: "Café Lumen" }),
    ev("1:1 with Priya", "work", d(2, 10, 15), d(2, 10, 15, 30), { id: "one-on-one", place: "Room 4" }),
    ev("Pick up dry cleaning", "home", d(2, 10, 17, 15), d(2, 10, 17, 45), { id: "dry-cleaning" }),
    ev("Dentist", "home", d(2, 5, 8, 30), d(2, 5, 9, 30), { id: "dentist", place: "Harbor Dental" }),
    ev("Quarterly planning", "work", d(2, 11, 10), d(2, 11, 12), { id: "planning", place: "Big room", invitees: ["Whole team"] }),
    ev("Board games night", "family", d(2, 13, 19), d(2, 13, 22), { id: "board-games", place: "Jo's place" }),
    ev("Run club", "fitness", d(2, 6, 8), d(2, 6, 9), { id: "run-6" }),
    ev("Run club", "fitness", d(2, 13, 8), d(2, 13, 9), { id: "run-13" }),
    ev("Run club", "fitness", d(2, 20, 8), d(2, 20, 9), { id: "run-20" }),
    ev("Spring break", "holidays", d(2, 8), d(2, 12), { id: "spring-break", allDay: true }),
    ev("Flight to Lisbon", "travel", d(2, 24, 7, 10), d(2, 24, 9, 45), { id: "flight", place: "Gate B12", notes: "Confirmation QX7R2L" }),
    ev("Lisbon", "travel", d(2, 24), d(2, 27), { id: "lisbon", allDay: true }),
    ev("Launch retro", "work", d(2, 17, 16), d(2, 17, 17), { id: "retro" }),
    ev("Mum's birthday", "family", d(2, 19), d(2, 19), { id: "birthday", allDay: true }),
    ev("Car service", "home", d(2, 22, 8), d(2, 22, 10), { id: "car" }),
    ev("Offsite", "work", d(2, 30, 9), d(2, 30, 17), { id: "offsite", place: "Lakeside lodge" }),
  );
  // The rest of the year: a deterministic handful per month.
  const extra = [["Book club", "family", 19], ["Haircut", "home", 11], ["Team lunch", "work", 12], ["Swim", "fitness", 7], ["Weekend away", "travel", 9]];
  for (let m = 0; m < 12; m++) {
    if (m === 2) continue;
    for (let i = 0; i < 4 + (m % 4); i++) {
      const [title, cal, h] = extra[(m + i) % extra.length];
      const day = 2 + ((m * 7 + i * 6) % 26);
      out.push(ev(title, cal, d(m, day, h), d(m, day, h + 1)));
    }
  }
  out.push(ev("New Year's Day", "holidays", d(0, 1), d(0, 1), { allDay: true }), ev("Summer holiday", "holidays", d(7, 2), d(7, 13), { allDay: true }));
  return out;
}
