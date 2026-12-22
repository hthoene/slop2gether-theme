# Mobile wall survey template

Open `#example-mobile-wall-survey`. Isla Renner walks the dry stone walls above Arrowgill and records
where they have fallen. Five changes wait on the phone when the example opens.

1. Choose **Signal** in **Demo controls**. The changes go out in order. One transfer fails and two
   gaps turn out to have been changed by colleagues as well.
2. Open **Changes** and choose **Try again**, then **Compare**. Marn changed the width and note of the
   gap at 212 m. Tove deleted the one at 431 m. Nothing is preselected. **Undo** or **Change** brings
   a decision back with both versions, even after it was sent.
3. Choose **No signal** while a change is being sent. It stays on the phone and goes out again later
   without a duplicate.
4. Turn on **Phone storage is full** and add a gap. The entry stays open. Removing sent pictures
   makes room and saves it. A large new picture may still not fit, so leave it out or free the phone.

Entries, drafts, decisions and the simulated shared book stay in this browser across reloads. **Start
the day again** and the reset button remove them. Nothing is uploaded.

Copy [MobileWallSurvey](mobile-wall-survey.tsx) and the `wall-*` files into your themed React app. Leave
out [wall-demo](wall-demo.tsx). Replace `send` and `receiveOthers` in [wall-merge](wall-merge.ts) with
requests to your service. It should compare revision numbers and reject a write based on an older
version. Keep pictures in IndexedDB when they no longer fit in local storage. The walls, people and
drawings are invented.
