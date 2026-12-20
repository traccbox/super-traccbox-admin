# TraccBox Super Admin

The internal console for running the TraccBox platform. It is separate from the customer dashboard on purpose.

**It runs on sample data and has no real sign-in.** Do not put it on a public address until the backend checks
that every request comes from a super admin, with two-step sign-in.

```
npm install
npm run dev     # http://localhost:8090
npm test
npm run build
```

Screens: Overview, Companies, People, Usage and cost, Plans & billing, Features, Leads, Announcements,
Mobile app, Team, Activity log. The "Preview as" box in the sidebar (sample only) shows what each team role may do.

- `src/api/platform.ts` – the rules (suspending, plan limits, trials, payments, people, leads, usage, app versions, announcements, team roles). Tested.
- `src/api/sample.ts` – sample data. Replace with API calls.
- `src/store.tsx` – one action per future API call. Changes last until the page is reloaded.
