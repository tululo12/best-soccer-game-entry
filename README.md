# DERBY DAY — Solstice vs Northlight

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/tululo12/best-soccer-game-entry/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/tululo12/best-soccer-game-entry/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 7v7 soccer derby in a sunlit stadium: Solstice (amber) vs Northlight (teal).
Shape attacks instead of chasing the ball — led passes into space, through-balls that split
the line, wide crosses that curl to a leaping header in the box, and charged shots that rise
toward the corner while diving keepers read them. Every system announces itself in giant
on-pitch labels — PRESS, CROSS, HEADER!, OFFSIDE, READ IT! — readable at a glance.

## How to play

Open `game/index.html` in a desktop browser. Keyboard and mouse:

- **WASD / arrows** — move the highlighted player (yellow ring)
- **Shift** — sprint (drains stamina; the bar above the player turns red when tired)
- **X** — pass with lead toward your aim direction
- **C** — through-ball into space behind the defence
- **Z** — cross toward the far post; your nearest forward sprints in, leaps and heads it at goal (defenders can head it clear)
- **Hold Space, release** — charged shot; full charge flies harder but can sail over
- **Q** — switch to the teammate nearest the ball
- **V** — slide tackle (wins the ball clean or concedes a foul and a free kick)
- **B** — toggle the broadcast camera (it follows the ball and zooms into the attacking third)

Teammates make runs and press the ball carrier; opponents press and hold their shape.
Wide carriers cross for a header duel in the box. The attacking view marks the through-ball
lane, the curling cross arc to the leaping header and the offside line, with stamina bars on
the sprinters and pressers. The cover view opens on a
foreground derby duel — Solstice's number 9 shielding the ball under a sun burst while
Northlight's presser closes in beneath aurora arcs, stamina bar already red.
The match clock runs 0' to 90' over 2, 3 or 5 real minutes. At full time you get the
final score, shots, possession and passes, plus a REMATCH button. A draw goes to a
penalty shootout. Sound is synthesized live (whistle, kicks, crowd roar) — no audio files.

## What's on the pitch

- Full markings: centre circle, penalty boxes, penalty spots, corner arcs and flags
- Mowing stripes, two goals with nets, and a living crowd — Mexican wave, flags, team
  banners, and an eruption of confetti when the ball crosses the line
- A big scoreboard and match clock on screen at all times; GOAL banner and crowd reaction on goals
- A sun tifo for Solstice and aurora ribbons for Northlight in the stands, so the derby
  reads at a glance; the full-time screen shows a drawn match and its penalty score together
  under a giant winner line, and fast balls carry a speed streak so their pace reads
- Diving goalkeepers with giant gloves who read the shot, leaping headers from crosses, stamina that rewards pacing your sprints
- A broadcast camera that follows the ball and zooms into the attacking third, so runs,
  pressing and the keeper's dive stay big and readable; team crests and banners name the derby

## Source layout

One job per file under `game/`: `pitch.js` (grass, markings, stands, crests), `players.js`
(squads, stamina, switching), `ball.js` (led passes, through-balls, rising shots),
`ai.js` (pressing, runs, shape), `keeper.js` (shot reading, dives), `crowd.js`
(wave, eruptions), `match.js` (kickoff, goals, full time, penalties), `hud.js`
(scoreboard, clock, full-time screen), `input.js`, `audio.js`, `camera.js`
(broadcast camera following the ball), `main.js` (loop and
deterministic `?shot=` scenes used for the screenshots).

Note: the game is designed for keyboard and mouse on a desktop browser; on a phone
without a keyboard you can watch the match but cannot play it properly.

## License

MIT — see `LICENSE`. Team names, art and sounds are original.
