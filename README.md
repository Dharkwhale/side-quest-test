# Side Quest Test

Small MVP test version of Side Quest, built for a real phone test with a
small crew. It is a separate test app, not the live product. The original
Side Quest repo and backend are untouched.

## What is in it

- Pick a city first: Ikeja, Lagos or Bodija, Ibadan.
- Each city has 12 stops on a Candy Crush style winding map, split into
  4 quests of 3 stops. Every place is used once, no quest crosses cities.
- Screens: Discover, Quest map, My progress. No account, no backend, no
  admin, no create flow, no XP or badges.
- Progress, check-in photos, notes and feedback are saved in the phone
  browser (localStorage) and survive reload. My progress has a tester
  reset button.
- Light and dark mode follow the phone setting, with an Auto / Light /
  Dark toggle for testing.
- PWA manifest and icons, so it can be added to the home screen.

## Check-in, the fixed version

Photo plus a short note is the main proof. Location is supporting
evidence:

- GPS watches for up to 25 seconds and keeps the best accuracy fix,
  showing live accuracy and distance from the stop before you submit.
- Check-in radius is 500 m for large places (mall, park, market, zoo,
  gardens, amusement park) and 300 m for the rest.
- Accuracy worse than 150 m is a warning, not a hard block, when a photo
  and note are present.
- Denied, timeout, too far and low accuracy each say what happened, with
  the numbers shown.
- Check in anyway needs a photo and note, saves flagged for the host, and
  still finishes the quest. There is no admin approval queue.

## Honest caveats

- Only 11 of the 24 stop pins were verified from public sources matching
  name and area. The other 13 are marked "Pin to verify" and open a Google
  Maps search instead of a guessed pin. Their check-ins save flagged
  until the pin is confirmed on the ground.
- Costs and times are estimates to verify, not confirmed prices or hours.
- Visited badges mean Tunde has personally been there (4 in Ikeja, 9 in
  Bodija). Unvisited stops have no host note, on purpose.
- Each phone tracks its own progress. There is no shared party state
  across phones in this test version.

## Run it locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Note that camera and GPS need HTTPS or
localhost, and behave best on a real phone.

```bash
npm run build
npm run lint
```

## Deploy for the phone test (Vercel)

1. Import this repo in Vercel. Framework preset: Next.js. No environment
   variables needed.
2. Deploy the `feat/mvp-test` branch to get a preview link, or merge to
   `main` when approved for the production link.
3. Open the HTTPS link on Android and iOS, allow camera and location,
   and add it to the home screen if you like.
4. Send the link to the crew on WhatsApp. Anyone with the link can open
   it, so keep it inside the crew. There are no secrets in this code.

## Phone test checklist

1. Pick Bodija, open a quest, check the map in Light and Dark.
2. At one stop, add a photo and note, allow location, watch the accuracy
   and distance numbers.
3. Try one Check in anyway and confirm it shows flagged, not waiting for
   admin.
4. Finish the 3 stops, answer the feedback, copy the WhatsApp result,
   then reset in My progress.
5. Note any distance that looks wrong. That tells us which pins to fix
   first.

Preview deployment trigger: Vercel preview for feat/mvp-test phone testing.
