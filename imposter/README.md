# Ordbluff

A pass-and-play word bluffing game for 3–15 players on one phone. There are no names: pick how many you are, sit in a circle and pass the phone round (Player 1, 2, 3 …).

Every player sees the same secret word except the imposter, who is told they're the imposter and gets a clue. The clue is only there to help the imposter survive the round, not to work out the word (the others' clues do that):

| Mode | Clue for the word "Batman" |
| --- | --- |
| Similar word | Superman |
| Niche | Clown, Butler or Parents (a random one each round) |

## Files

| File | What it is |
| --- | --- |
| `index.html` | Layout and styles |
| `app.js` | The screens (setup → reveal → discuss → result), bottom sheets and spring animations |
| `game.js` | Game rules, no UI code (picking imposters, words and who starts) |
| `words.json` | 12 categories × 40 words in Swedish and English |

Run it from any static web server (it loads `words.json` with `fetch`, so opening the file directly won't work):

```sh
python3 -m http.server --directory imposter 8000
```

## Rules the engine follows

- **Fair imposters:** someone who was imposter last round is less likely to be picked again (weight 0.5, then 0.8, players who haven't been it for a while go up to 1.5). It isn't a hard "never twice" rule, because then everyone would know last round's imposter is safe. Over many rounds everyone is imposter equally often.
- **No repeated words** until every word in the chosen categories has been played.
- **Who starts** is random, with the imposter half as likely to start.
- Changing the player count resets the imposter history, since seat numbers then mean different people.

## Adding words

Each entry in `words.json` is `{ "sv": [word, similar, [niche, niche, niche]], "en": [...] }`. The game picks one niche clue at random each round, so the same word doesn't always give the same clue. The similar word can also be a list. The similar word should be close enough that clues overlap (Coffee/Tea), not a synonym. The niche clue is something the imposter could say out loud as their own clue and survive the round:

- One step from the word, and it takes ball knowledge to see the link: PewDiePie → **T** (the T-Series battle), Spider-Man → **Love letter**, Batman → **Clown**.
- Don't spell the reference out: **T**, not "T-Series".
- Short and natural, so a player who knows the word might say it too. It is always shown on one line. An oddly specific phrase ("Astronaut ice cream") gives away that it came from the app.
- No chains (Spider-Man → Hulk → Thor → …).

## Moving to Xcode later

The split above maps directly onto a SwiftUI app:

- `words.json` → add to the app bundle as is and decode with `Codable`.
- `game.js` → `GameEngine.swift`: the same pure functions (`pickImposters`, `pickWord`, `pickStarter`, `newRound`, `cardFor`). Use `SystemRandomNumberGenerator`.
- `app.js` screens → `SetupView`, `RevealView`, `DiscussView`, `ResultView`, switched by an enum in an `@Observable` game model.
- Hold to reveal → a `DragGesture(minimumDistance: 0)` that flips the card with `.spring(response: 0.32, dampingFraction: 1)` while pressed.
- Bottom sheets → native `.sheet` with `.presentationDetents`.
- Saved settings and history → `@AppStorage` or a small JSON file.
