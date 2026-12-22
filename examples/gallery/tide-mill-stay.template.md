# Guesthouse template

Choose **Templates** or open `#example-tide-mill-stay`. Follow a weekend from the home page, choose a
room and open **Getting there**. The dates, guests and room stay with you on every page. Use **Back** to
return to the plan at the same dates. Every page has its own address, such as
`#slakehithe/rooms/stone?from=2027-02-05&to=2027-02-07`.

Copy [TideMillStay](tide-mill-stay.tsx) and the `slake-*` files it imports into your themed React app.
Render `<TideMillStay />` for a standalone site. Replace `loadNights` in
[slake-rooms](slake-rooms.ts) with the answer from your booking system and keep every compulsory
cost in `costs`, so the first total is also the last. [slake-tides](slake-tides.ts) holds the rule that
makes this place special. Swap it for whatever decides when your guests can arrive.

Draw your own building in [slake-section](slake-section.tsx) and measure your rooms for
[slake-plans](slake-plans.tsx). Write down what each room lacks. The request page validates the form and
shows a confirmation, but sends nothing. The mill, its owners, tides, bookings and prices are invented.
