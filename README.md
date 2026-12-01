# Repair Shop (working title)

Prototype of a PC repair shop game. Customers bring broken machines, you work on the open PC,
find the real fault and decide how honest the bill is. One working week with rent due on Friday.
Twenty faults in groups that look alike on power-on, generated jobs with their own machine,
complications and words, customers arriving all day, a job rack with deadlines, parts fetched from
the shelf, multi-step repairs, soldering and paste mini-games, warranty returns and delayed fraud.
The first customer is a guided tutorial.

Four difficulties: Easy (few customers, open fault handbook, hints, suspect list), Normal (the
original balance, handbook pages unlock as you meet faults, hints cost money), Hard (more rush,
dead-on-arrival parts, customers who describe the wrong symptom, no hints) and Custom (every value
and helper adjustable). What you learn about faults carries over from week to week.

The only question this prototype answers: is the fault-finding fun enough that people play again?

## Run

The game uses ES modules, so it needs a local web server:

    python tools/serve.py

Then open http://localhost:8766. Self-test: http://localhost:8766/tools/selftest.html
(or `node tools/selftest.mjs` where Node is installed).

## Layout

- `src/sim/` game logic, no canvas, covered by the self-test (`difficulty.js` presets, `help.js` hints and suspects)
- `src/data/` the jobs and all English text
- `src/render/` font, sprites, shop interior
- `src/scenes/` title, morning, shop floor, counter, bench, shelf, mini-games, handbook, invoice, day and week end
- `src/tutorial.js` guided first customer and one-time tips

Measured values follow the workshop SOPs. All customers are invented.
