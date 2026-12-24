# Hachi Takoyaki front end: handoff

Run: `npm run dev`. Build: `npm run build`. Vite, ES modules and Three.js (loaded separately, builder only).

## Where things are
- `src/data.js`: all menu, sauce, drink and catering copy
- `src/state.js`: the current box, and items collected for a quote
- `src/pan.js`: hero pan. `src/craft.js`: four-step turn
- `src/birria.js`: the consommé dip and the three-well dinner. Pairings live in `TACO_PAIRINGS` in `src/data.js`
- `src/takoyaki3d.js`: 3D box. `src/inside.js`: painted cross sections, used for the 3D cut face and the picker
- `src/order.js`: DM order slip. `src/catering.js`: estimator and quote form

## To wire up
| Marker | Where | What is needed |
|---|---|---|
| `data-todo="endpoint: catering-quote"` | `#quote-form` | Real POST. Today it writes up the request and offers email or copy. It never claims to have been sent. |
| `data-todo="photo: house-tiramisu"` | Catering vault | Dish photo. A typographic card stands in. |
| `data-todo="confirm: 6 pieces per guest planning guide"` | Estimator | Our assumption. Edit `PIECES_PER_GUEST` in `src/catering.js`. |
| `data-todo="verify: QR destination"` | Footer | Check where the supplied QR leads, and that its caption fits. |

## Good to know
- No prices were supplied, so none are shown. The order message asks Hachi to confirm the price and pickup spot.
- Instagram and Facebook cannot be prefilled from a link. Tapping either one copies the message first. SMS is prefilled.
- The estimator assumes one drink per guest when cloud drinks are included.
- Without WebGL, the builder shows the paper boat photo and every control still works.
- Fonts come from Google Fonts. Self-host them if privacy or offline use matters.

## Order bag, presets, filters and schedule
- **Next stops:** add confirmed dates to `SCHEDULE.stops` in `src/data.js`. Past dates hide themselves.
- **Order bag:** lives in `src/state.js` and is saved in the browser as `hachi_bag_v1`. Drinks and dipping cups from the builder get their own lines.
- **Presets:** `PRESETS` in `src/data.js`. None of them include a drink, because drinks are opt-in.
- **Menu filters:** `DISH_TAGS` in `src/data.js`.
- **Confirm with Chef Lineth:** whether the Veggieyaki batter and glaze are free of fish (dashi is often made with bonito). Until then the preset is named "Veggieyaki (No Bonito)", the builder asks strict vegetarians to check, and the menu still has a "Vegetarian" filter.
- **3D box controls:** drag or use the arrow keys to turn it, double tap or press Home to reset.
- **Dip cutout:** `photos-v3/birria-dip-cutout.webp` is cut from `birria-2.jpg`. The hand is cropped at the photo's top and right edges, so keep the cutout pinned to the top right of its section.
- **Taco quantity:** the stepper counts orders, because the number of tacos per order was not supplied. Confirm with Chef Lineth.
- **Photo crops:** the taco and Hachi Soba photos have a logo stamped in the corner. CSS crops it out, so remove `scale` / `--z` in `src/styles/menu.css` if you swap in clean photos.
