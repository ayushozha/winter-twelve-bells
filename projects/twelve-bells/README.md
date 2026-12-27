# Twelve Bells

[Play](https://winterlabs.srv1165436.hstgr.cloud/twelve-bells/) · [Watch a perfect run](https://winterlabs.srv1165436.hstgr.cloud/twelve-bells/watch.html) · [Jingle to New Year](https://itch.io/jam/play-talk-jam)

The whole city is waiting for midnight. Twelve brass bells are set around a clock face. One by one they light up. Catch the red hand inside each gold arc with a single press.

## How to play

Start the clock and follow the glowing bell. Press **Strike**, tap the dial or press Space while the hand is inside the lit arc. The clock can swing in either direction. Watch the next hour and arrow next to the controls. Each bell rings just once on a successful run. You have three chances. A missed bell sends the hand back to the previous target for another try.

The middle 37 percent of the window earns a perfect hit. A normal hit gives 90 points. Perfect hits give 140 plus 10 per consecutive perfect hit up to a 60 point bonus. The challenge keeps your best score on this device when storage is available.

Check **Practice** for slower swings and an unlimited number of passes. Missing a bell costs no chances in practice. Press P to pause or resume. Opening help or switching tabs pauses an active round. The sound control mutes the synthesized bell and mechanical contacts. There is no recorded music. The game honors reduced motion preferences for decorative motion and keeps the essential moving hand.

## Inside the clock

The model measures arcs in hours and updates from elapsed time rather than a frame counter. Each new bell has a target, direction and release delay. A successful strike starts the next swing from the center of the captured bell. Challenge speed rises from 1.95 hours per second in steps of 0.145. The half-width of the gold window contracts from 0.43 hours by 0.008 per bell. Practice uses a wraparound distance to support missed passes.

The trailer replays a deterministic sequence of exact center strikes through this same model. The 2,250 point score shown is reproducible with the exported perfectGame function. It illustrates one possible run.

## Local reproduction

Use Node.js 22 or later for the logic tests. From this directory, run `node --test movement.test.mjs` and `python -m http.server 8090 --bind 127.0.0.1`. Visit [the local clock](http://127.0.0.1:8090). No dependencies are needed to play.

From the repository root, run `npm run build` and `python test/flows.py twelve-bells` with Playwright Chromium installed. The browser test uses a controlled clock to check misses, pause and resume, unlimited practice, screen taps, keyboard input, exact hits, the end celebration and reset. Unit tests check both directions, edge hits, score, lockout, practice wraps, loss, and simulation at five rendering rates.

## Credits

A new browser game made December 27, 2026 for Jingle to New Year. At Ayush Ojha’s request, OpenAI Codex created the game design, clock simulation, graphics code, sound effects, tests, copy and Motion Studio trailer. OpenAI ImageGen supplied the theater illustration, visual concept, blank brass face, title lettering, brass bell, ticket and clock hand. Source Serif 4 is included under the SIL Open Font License from Fontsource. The reusable test harness and film camera come from Winter Labs. [Motion Studio](https://github.com/sarupurisailalith/motion-studio) generated the trailer sound effects and rendered the native game animation. No external account, telemetry or personal information is required.
