# Ordbluff

A pass-and-play word bluffing game for 3–15 players on one phone. There are no names: pick how many you are, sit in a circle and pass the phone round (Player 1, 2, 3 …).

Every player sees the same secret word except the imposter, who gets one of four things (set before dealing):

| Mode | Imposter sees |
| --- | --- |
| Similar word (default) | "You're the imposter" plus a close word, e.g. Tea when the word is Coffee |
| Vague hint | "You're the imposter" plus a broad hint, e.g. Morning |
| Nothing | Only "You're the imposter" (classic) |
| Secret mode | The close word, shown like a normal card, so they don't know they're the imposter |

## Files

| File | What it is |
| --- | --- |
| `index.html` | Layout and styles |
| `app.js` | The four screens: setup → reveal → discuss → result |
| `game.js` | Game rules, no UI code (picking imposters, words and who starts) |
| `words.json` | 10 categories × 20 words in Swedish and English |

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

Each entry in `words.json` is `{ "sv": [word, similar, hint], "en": [word, similar, hint] }`. The similar word should be close enough that clues overlap (Coffee/Tea), not a synonym. The hint should be broad (Morning).

## Moving to Xcode later

The split above maps directly onto a SwiftUI app:

- `words.json` → add to the app bundle as is and decode with `Codable`.
- `game.js` → `GameEngine.swift`: the same pure functions (`pickImposters`, `pickWord`, `pickStarter`, `newRound`, `cardFor`). Use `SystemRandomNumberGenerator`.
- `app.js` screens → `SetupView`, `RevealView`, `DiscussView`, `ResultView`, switched by an enum in an `@Observable` game model.
- Hold to reveal → a `DragGesture(minimumDistance: 0)` (or `onLongPressGesture` with `pressing:`) that flips the card while pressed.
- Saved settings and history → `@AppStorage` or a small JSON file.
