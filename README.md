# 🌊 Low Tide

**Somewhere quiet to go for a few minutes.** Open it: **https://brooklynkray.github.io/low-tide/**

![Low Tide](public/share.jpg)

It asks one question, *how are you doing?*, and offers two or three things that might help. Everything happens on the same beach, which changes from day to dusk to night with the clock.

| | |
|---|---|
| **Breathe with the sea** | The sea comes up the sand as you breathe in and goes back out as you breathe out. Four patterns, one to ten minutes. |
| **Come back to now** | Five things you can see, four you can feel, three you can hear, two you can smell, one you can taste. |
| **Let something go** | Write it down and send it out to sea on a floating flower with a candle in it. |
| **One small thing** | Something that takes two minutes, for days when everything feels like too much. |
| **Listen** | Sea, rain, wind, a warm night, a fire, birds, a singing bowl and slow music. Mix your own, set a timer, dim the screen. |
| **Lie back** | About four minutes of being told to do nothing, slowly. |
| **Draw in the sand** | The tide tidies up after you. |
| **Touch the water** | Every ripple is a note, and they all go together. |
| **Talk to somebody** | Real helplines in the UK and Thailand, one tap from every screen. |

## What it is and what it isn't

It is a quiet place. It is not a doctor, a therapist or a treatment. Slow breathing helps some people feel calmer, and the research is encouraging but small: [one trial](https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/) found five minutes a day lifted mood over a month, and [a later student study](https://uwaterloo.ca/psychology-discovery-conference/sites/default/files/uploads/documents/boucher_pdc_2024.pdf) did not find the same. So Low Tide doesn't promise anything.

**If you are in danger right now, call 999 in the UK or 1669 in Thailand.** In the UK you can also call Samaritans free on 116 123, at any time, about anything.

## Private

No account, no adverts, no tracking. What you write is never saved or sent. It only remembers your settings, on your own device, and it works with no signal once you have opened it.

On an iPhone or iPad, tap Share, then Add to Home Screen, and it opens full screen like an app.

## How it is made

TypeScript and nothing else at run time. The beach is one WebGL shader, drawn live: sand, wet sand that dries, foam, ripples and candlelight. Every sound is made as it plays, so nothing loops. The sea you hear is the sea you see.

```
npm install
npm run dev        # http://localhost:5195
npm test
node tools/play.mjs   # goes round every screen with real clicks and taps
```

© 2026 Brooklyn Kray. All rights reserved. See [LICENSE](LICENSE).
