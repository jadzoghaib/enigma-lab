# Enigma Lab

An interactive way to learn how the Enigma I cipher machine worked: operate it, predict it, then break it.

**Try it: https://jadzoghaib.github.io/enigma-lab/** (works on a phone too)

![Trace mode, showing the path of one letter through the machine](docs/trace.png)

## Run it yourself

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
npm install
npm run dev      # then open the address it prints
npm test         # checks the cipher maths
npm run build    # type-checks, then writes a static site to dist/
```

## The three modes

| Mode | What you do | What it teaches |
|---|---|---|
| **Trace** | Press a key and watch the current pass through the real wiring, stage by stage. Run ready-made experiments, encipher whole messages, change any setting. | One key press is nine substitutions in a row: `E = S ∘ R⁻¹ ∘ M⁻¹ ∘ L⁻¹ ∘ U ∘ L ∘ M ∘ R ∘ S` |
| **Predict** | Work out which lamp will light, using lookup tables, with hints if you get stuck. Three difficulty levels. | Nothing in the machine is random. |
| **Bletchley** | Slide a suspected phrase along a secret message, then run a Bombe over all 17,576 rotor positions. See how many keys there were. | Enigma never turns a letter into itself, and that weakness helps break it. |

![Bletchley mode, after the Bombe has found the key](docs/bletchley.png)

## How the code is organised

The maths and the interface are kept apart. Nothing in `src/engine` knows there is a screen, so you can read it on its own as a description of the machine.

```
src/
  engine/       The cipher maths. No interface code.
    wirings.ts    historical rotor and reflector wiring
    machine.ts    stepping, the rotor formula, and the nine stages
    crib.ts       which crib positions are impossible
    bombe.ts      the search for the rotor start position
    keyspace.ts   how many keys there were
    puzzle.ts     makes the Bletchley messages
    random.ts     random settings
    selfTest.ts   AAAAA must become BDZGO
  content/      The words: stage explanations, experiments and German messages
  hooks/        Timing: stage-by-stage playback, running the Bombe in slices
  components/   The parts you see: keyboard, lamps, rotors, wiring diagram
  modes/        One file per screen, putting the parts together
  styles/       CSS
tests/          Known answers, stepping, and full codebreaking runs
```

A good order to read it in: `alphabet.ts`, `wirings.ts`, `machine.ts`, `crib.ts`, `bombe.ts`.

## How we know it is right

- `AAAAA` becomes `BDZGO` with the standard test settings. The app checks this every time it opens and shows the result in the header.
- With all rings at B, `AAAAA` becomes `EWTYX`.
- It deciphers a real message sent from the Russian front on 7 July 1941, using the real key for that day: moved rings and ten plugboard cables. The result matches the published text letter for letter.
- The middle rotor double-steps, so the rotors repeat after 16,900 key presses rather than 17,576.
- For 200 random settings, enciphering twice gives back the original letter, and no letter ever becomes itself.
- The Bombe finds the true key in 24 generated puzzles, half of them with five unknown plugboard cables.

Every push to `main` runs these tests first. The site is only published if they pass.

## What is simplified

In Bletchley mode you are told the rotor order and reflector, and the rings are all at A. The real codebreakers had to work those out too. The Bombe here follows the same logic as the real one (assume a cable, follow what it implies, reject contradictions), but in software and one position at a time. The Bletchley messages are invented.

## Sources

The 1941 message was broken and published by Geoff Sullivan and Frode Weierud. The key for that day is on their [Crypto Cellar](https://cryptocellar.org/bgac/e-keys-july-1941.html) site. The text and its solution here come from the Franklin Heath Enigma wiki ([messages](https://web.archive.org/web/2020/http://wiki.franklinheath.co.uk/index.php/Enigma/Sample_Messages), [decrypts](https://web.archive.org/web/2020/http://wiki.franklinheath.co.uk/index.php/Enigma/Sample_Decrypts)).

Built with React, TypeScript, Vite and Framer Motion.
