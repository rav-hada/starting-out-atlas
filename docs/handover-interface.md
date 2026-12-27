# For the interface branch: points found by the cold reader, 25 December 2026

These sit in cards and bars that `t3/reader-first-redesign` is changing, so the data branch leaves them alone.

1. **Two official pay figures on the opening card.** India shows one amount ("78 left") above "two official pay figures
   differ". The "02 Pay" tile shows one count while the card above shows two (Germany, United Kingdom, Switzerland,
   Netherlands, Spain, India, China). Show both, or say they differ.
2. **The small 2019 to 2025 line on the cards** prints bare values (1,000 to 1,029) with no unit, in 2019 money, beside
   amounts in 2025 money, and draws one count where two disagree.
3. **The tile strip** leaves out who, out of how many, and the 2019 value. Ranges run high to low ("4.9–4.6 years").
4. **Jobs page, United States and United Kingdom:** head counts cover ages 16 to 24, but the rows say 15–24. The US figure
   out of 1,000 is an estimate (its 15-year-olds are added) and is not marked on the row.
5. **Renting and Buying:** Austria and Sweden show the same rounded change in different groups, because Sweden's second pay
   count moves it. Say so on the row.
6. **My pay:** a grey bar that is grey because of a second pay count does not say so (Poland, Sweden).
7. **iPad, 1024 wide:** two footer lines run over 95 letters. In `src/components/Chart.tsx`, `max-w-[90ch]` to about
   `max-w-[80ch]` should fix both failing browser tests (not tried).
8. **Pay by US metro area** is in `home-affordability.json` (`cities[].pay`) and not yet shown.
9. **The Details panel sits 15 px off the right edge** when the Mac shows permanent scroll bars (a mouse is plugged in):
   `scrollbar-gutter: stable` in `src/styles/global.css` keeps the bar's room free while the panel is open. The test
   "the drawer slides in and out" fails then, on older commits too.

## Done on 25 December 2026

- Item 1: the opening card shows both official pay figures, and the tiles say when the two differ.
- Item 2: the small line under a card is headed with its unit, the 2019 money it is in, and which pay count it draws.
- Item 3: tiles say who, out of how many and the 2019 value; ranges run low to high.
- Item 4: US and UK jobs rows say ages 16 to 24, and the US figure out of 1,000 is marked an estimate.
- Item 5: a row placed in "about the same" only because of its second pay count now says so.
- Item 6: a My pay bar that is grey because of a second pay count says so.
- Item 9: not done.

Also: Buying now leads with the monthly loan payment against pay, with the price in years of pay beside it; Japan and
India show the price only (no open loan-rate figure); India's pay figures are shown to 2024, named and not counted.

