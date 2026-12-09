# Emberhelm

A survival action game. You are an empty suit of armour kept alive by its last flame. Survive each night until dawn, defeat the guardian, and recover your armour piece by piece.

## Play

Online: https://emberhelm.novafox.fr


Double click `Emberhelm.cmd` in the project folder. It starts a small local server and opens the game in an app window. Node.js is required.

Saves go to `data/save.json` and settings to `data/settings.json`. Logs go to `logs/`.

## Controls

- Move: WASD, ZQSD or the arrow keys
- Skills: Q and E (A and E on a French keyboard), or 1 and 2
- Dash: Space or Shift
- Pause: Esc or P
- Phone or tablet: drag on the left half to move, buttons on the right for skills and dash
- Gamepad: left stick or D-pad to move, X and Y (or B) for skills, A to dash, Start to pause. Left, right and A pick a blessing

## How it plays

- **A run** lasts 5 to 9 minutes. Your weapon strikes on its own. You move, dash and cast two skills. At dawn the stage guardian appears. Defeat it to win.
- **Blessings**: every level up offers a choice of three. Stat boosts, relics (orbs, bolts, nova, daggers, brand, spark, halo, spirit blade, cinder rain) or skill upgrades. They last for the current run only. Up to three relics, four with the Reliquary rite.
- **Loot**: elites always drop gear, bosses drop the best, any hollow can drop something. The longer you survive, the better the odds.
- **Risk**: if you die, each item you carry has a 20% chance to be lost. A shrine appears halfway through each stage. Stand in its light to secure everything you carry.
- **Weapons**: seven styles share the weapon slot. Sword (balanced), greataxe (wide and heavy), spear (long thrust), twin daggers (fast, extra crit), warhammer (slow, stuns), scythe (full circle) and ember staff (fireballs from afar).
- **Gear**: 8 slots. Each item has one fixed stat and up to three random stats. Six rarities from common to mythic. Legendary items add one special power, mythic items two. Mythics only drop in Nightmare and the Endless Night.
- **Forge**: reroll the random stats with iron, or upgrade an item up to +10 with embers and iron. Break down unwanted items for iron.
- **Skills**: 2 active skills and 1 passive. Skills drop from elites and bosses, duplicates level them up to 5.
- **Altar**: spend embers on permanent bonuses, grouped into body, spirit, fortune and rites. Rites unlock as stages are cleared: shrinekeeper, free rerolls, banishment, extra starting blessings, a second dash and a fourth relic slot.
- **Campaign**: 8 stages, each gives back one piece of the armour. Beating the Throne of Night opens the Endless Night and a Nightmare version of every stage (much harder, better loot, more embers).
- **Points of interest**: ember chests, healing springs, ember wells, cursed cairns (an elite with rare loot), rifts (hold the circle for 12 seconds under attack) and blood altars (pay 30% health for a free blessing) appear in the dark. A marker on the edge of the screen points to each one nearby.
- **Pause menu**: shows what you carry and what is protected, tap an item to see its stats.
- **Hazards**: falling icicles in the Frost Bastion, falling rocks in the Cinder Mines, closing darkness on the Throne of Night.
- **Daily bonus**: the first run of each day gives 50% more embers.
- **Bounties**: three daily contracts (kills, elites, streaks, points of interest and more) pay embers and iron. Finishing all three opens a bounty chest.
- **Omens**: on a stage already cleared, light omens before the run (swarm, iron hides, blood moon, restless dead, no sanctuary, deep dark). Each makes the night harder and adds embers and luck.
- **Kill streak**: kills in quick succession build a streak, every 50 pays extra embers.
- **Journal**: feats, a codex of weapons, creatures, guardians and legendary powers, all records, and a guide.
- **Enemies**: hollows, wraiths, brutes, bone archers, hollow priests that heal their allies, fallen knights that charge, plague bloats that burst into bile, and more.
- **Stuck on a stage?** Each stage shows a recommended Might. Replay earlier stages to farm gear and embers, reroll and upgrade at the forge, then come back.
- **Varek**, the Ashen Warden, guides you through the first steps.

## Cloud save (web version only)

Players can sign in with Google to keep their progress on every device. It uses Firebase (Authentication with Google, and Firestore). Fill `app/src/config.js` with the web app values from the Firebase console, publish the rules from `app/firebase/firestore.rules`, and add the site's domain to the authorized domains. Until `config.js` is filled, the option stays hidden. The CrazyGames build never uses it.

## Project layout

- `app/index.html`, `app/style.css`: page and styles
- `app/src/core.js`: helpers, translation and event bus
- `app/src/data.js`: stats, rarities, gear, skills, blessings, enemies, stages, bosses, upgrades, feats
- `app/src/meta.js`: profile, items, stats, forge, skills, upgrades and run rewards
- `app/src/game.js`: the run simulation and the test bot (no drawing, runs in Node too)
- `app/src/art.js`, `app/src/render.js`: everything drawn in code on a canvas
- `app/src/hud.js`, `app/src/ui.js`, `app/src/ui2.js`, `app/src/mentor.js`: in-run interface, menus (Altar, Bounties, Journal, What's new) and the mentor
- `app/src/i18n.js`, `app/src/i18n2.js`: English and French text
- `app/src/audio.js`: sound effects and music generated in the browser
- `app/src/input.js`, `app/src/ads.js`, `app/src/storage.js`, `app/src/main.js`: input, rewarded ad placeholder, saving and the main loop
- `app/tools/serve.js`, `app/tools/launch.ps1`: local server and launcher
- `app/tools/build-crazygames.ps1`: builds `dist/emberhelm-crazygames-basic.zip` (no ads) and `-full.zip` (rewarded ads, CrazyGames SDK v3)
- `app/tools/sim.js`: balance simulator. `node app/tools/sim.js runs=40` plays runs with the bot, equips gear, buys upgrades and prints progress per run

## Testing

- `?bot=1` lets the bot play, `&speed=4` runs the game four times faster.
- Rewarded ad bonuses: rise again, double embers, new blessing choices, and saving one item lost to the night. On the web they play a short placeholder, on CrazyGames Full a real ad, the CrazyGames Basic build has none.
- Use another data folder for tests: set `EMBERHELM_HOME` and `PORT` before starting `app/tools/serve.js`.

## Version

1.26129
