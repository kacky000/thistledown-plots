# Thistledown Plots

[![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/kacky000/thistledown-plots/rank.svg)](https://make.fun/c/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/kacky000/thistledown-plots/reward.svg)](https://make.fun/c/best-gardening-game-20261201-2200)

An original gardening game for the make.fun "best gardening game" bounty: four raised beds, a well, a compost bin and a market stall, one 28-day season at a time.

![cover](screenshots/1-cover.jpg)

## How it plays

- **Buy seeds** at the market stall and **sow** them with the seed bag.
- **Water** with the can (12 pours, refill at the well). Wet soil stays wet into the next day; sun dries it, heat dries it fast, rain waters every bed. A crop that spends **two dry nights** wilts; pull it for compost.
- **Soil** matters: every harvest takes some richness out of the tile, compost puts it back, and rich soil grows faster.
- Crops pay on **different schedules**: radish (3 days, cheap), lettuce, carrot, strawberry and runner bean (ripen once, then again every few days), sunflower, and pumpkin (13 days, $125 each). Each one only grows in its seasons, and the stall shows the last day you can still sow it.
- **Fair days** (day 14 and 28) pay double for one crop, marked on the calendar. Each season has a sales goal.
- **End the day** to sleep: the night falls, the weather acts, the crops grow, and a dawn report says what grew, ripened, went thirsty or wilted.

## Controls

| Input | Action |
| --- | --- |
| Click a bed | use the tool in hand |
| 1 / 2 / 3 / 4 | watering can / seed bag / hands / compost |
| Q / E | previous / next seed packet |
| Click the well | refill the can |
| B / S | buy the selected seed / sell the basket |
| N or Enter | end the day |
| M | mute |

## Run it

Serve `game/` with any static HTTP server and open `index.html` in desktop Chrome. No build step and no network requests.

```
python -m http.server 8080 --directory game
```

## Layout

`game/js/`: `config.js` (crops, seasons, weather, layout), `garden.js` (beds and soil), `crops.js` (growth, stages, wilting, picking), `weather.js` (forecast and drying), `calendar.js` (fair days, last sowing day), `inventory.js`, `market.js`, `tools.js` (what each click does), `day.js` (ending a day and a season), `effects.js`, `audio.js`, `render-garden.js`, `render-plants.js`, `render-ui.js`, `screens.js`, `render.js`, `game.js` (state and input), `shots.js` (screenshot scenes played with the real rules), `main.js`.

`tools/smoke.mjs` plays two seasons headlessly; `tools/capture.mjs` takes the screenshots with headless Chrome (`?shot=cover|dawn|harvest|season`).

## License

MIT
