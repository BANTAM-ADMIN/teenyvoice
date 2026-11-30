# teenyvoice

A **488,471-byte HTML file** that reads English aloud. The file holds the pronunciation dictionary, a small neural network, and a synthesizer that turns pulses and noise into speech. You can disconnect from the internet, give it a sentence you just made up, and hear what half a megabyte sounds like.

[Open the live demo](https://bantam-admin.github.io/teenyvoice/). The opening reading starts automatically when your browser allows audio. If it waits, press **Speak**.

To use it offline, download this repository with **Code → Download ZIP**, unzip it, and open **index.html** in Chrome or Edge. Type a sentence and press **Speak** to hear it and watch its waveform. **Download WAV** saves the last reading as 24 kHz mono audio. Press **Stop** mid-sentence to save just the part you heard. Synthesis runs on your CPU. [Player file](index.html)

“The silver key was tucked inside a yellow teapot.” Hear that sentence straight from the bundled player. [Play the sample](audio/teapot.wav)

## Listen for the difference

The comparison plays two sentences three times each, matched for loudness. Listen to how long *spoon* lasts, and how the voice moves from *bell* into *rang*. [Play the 20-second comparison](audio/comparison.wav)

| Sentence | Original Paradee v2f | Earlier compact player | This player |
| --- | ---: | ---: | ---: |
| The copper spoon slipped into the bowl of cherries. | 0.00 s | 3.60 s | 7.05 s |
| The brass bell rang above the narrow doorway. | 10.85 s | 14.18 s | 17.48 s |

## How the voice fits

The player first turns words into phonemes. A network looks at the neighboring sounds to predict how long each one lasts, where the pitch moves, and how the spectrum changes on the way to the next sound. Every 6.25 milliseconds the synthesizer shapes a harmonic pulse, adds filtered noise for sounds like *s* and *sh*, and overlaps the result with the preceding slice. Those slices give you 24,000 audio samples per second.

The final training run used one million distinct readings from PersonaChat dialogue and WikiText-103 prose. Paradee v2f supplied the reference. A small network learned to correct harmonic strengths across 80 frequency bands. The finished player averages four checkpoints from that run and applies an equalizer fitted to the sound the compact player actually produced.

The page stores the four byte positions of its floating-point weights in separate groups so gzip can compress them more tightly. At load time it restores the original weights byte for byte.

| Inside the HTML, on disk | Bytes |
| --- | ---: |
| Packed voice, pronunciation data and WebAssembly synthesizer | 455,513 |
| Compressed JavaScript engine, as embedded | 10,680 |
| Embedded third-party notices | 4,665 |
| Interface, worker, loader and HTML markup | 17,613 |
| **Total** | **488,471** |

## How close did it get?

On 256 held-out readings, the new voice scored closer to Paradee on speaker similarity for **223 sentences**. Its mean similarity rose from 0.9281 to 0.9347. The speaker encoder also helped train the equalizer, so the transcription result is worth hearing alongside that score. On the same 2,495 words, the recognizer made **210 word edits** for this player, **211** for the earlier compact voice and **109** for original Paradee. The experiment improved timbre more than intelligibility. [Measurements and evaluation details](experiment.json)

## Render your own WAV

With Node.js 22, run this command from the repository folder. It reads the engine from the same HTML, uses only Node built-ins, and writes 24 kHz mono PCM to a new file. Using this sentence reproduces the sample above.

```sh
node render.mjs "The silver key was tucked inside a yellow teapot." my-sample.wav
```

## Credits

Sahil Mahendrakar distilled Paradee from hexgrad’s Kokoro-82M. This experiment learned from the Paradee v2f voice and uses signal-processing routines from its WebAssembly engine. [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) · [Paradee](https://github.com/sahilmahendrakar/paradee) · [MesmerTools v2f engine and voice](https://mesmer.tools/free-tools/tts-generator)

English pronunciation uses dictionary entries from Misaki 0.9.4 and a pruned version of Flite’s CMU letter-to-sound graph. The player also carries these notices under **Credits & licenses**. [Misaki](https://github.com/hexgrad/misaki) · [Flite](https://github.com/festvox/flite) · [Third-party notices](THIRD_PARTY_NOTICES.txt)
