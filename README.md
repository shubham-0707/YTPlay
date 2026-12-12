# YTPlay 🎵

YTPlay is a Chrome extension for the [YouTube Music web player](https://music.youtube.com). Seek with the arrow keys without focusing the progress bar, follow lyrics as a song plays, or press **M** to search by voice.

## See YTPlay in action

[![Watch the 25-second YTPlay demo](docs/ytplay-demo-cover.jpg)](docs/ytplay-demo.mp4)

[Watch the demo (25 seconds, MP4)](docs/ytplay-demo.mp4) to see arrow-key seeking, synced lyrics, and a voice search for “Supreme Leader” that lands on the matching song.

Soundtrack: “Happy Beats / Business Moves, Vol. 12” by [Sascha Ende](https://ende.app), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The excerpt was trimmed, adjusted in volume, and faded.

## Playback shortcuts

**New in 3.1.0:** You can choose how far each arrow press seeks and, independently, whether a double-tap changes tracks. The defaults are unchanged: **10 seconds** per press and **double-tap track switching on**.

| Key | Action |
| --- | --- |
| → / ← | Seek forward / backward by the configured distance (1–60 whole seconds). |
| → → / ← ← | Next / previous track when double-tap is on. When off, each tap seeks immediately instead. |
| ↑ / ↓ | Raise / lower the volume by 5 percentage points. |
| M | Open voice search. |

**For precise 5-second seeking:** Click the **YTPlay** extension icon, set **Seek distance** to **5 sec** using the slider or number field, turn off **Double-tap to change tracks**, and click **Save settings**. Three quick right-arrow taps now seek forward 15 seconds instead of changing songs. You can also reach this panel through **Extension options**. Saving applies the change to open YouTube Music tabs; no refresh is needed.

![YTPlay settings with a five-second seek distance and double-tap track switching turned off](docs/playback-shortcuts.png)

## Lyrics

Expand the player and open **Lyrics**, even if the song is already playing. When LRCLIB has timed lyrics, YTPlay highlights and scrolls to the current line. Click a line to seek to its timestamp.

When a song changes, YTPlay checks the player’s video ID and playback clock before using the new lyrics. If it can’t confirm the track, it waits rather than seeking on the wrong song. A timestamp outside the recording is ignored, not moved to the end. If LRCLIB has only plain text, you can read it without highlighting; if there’s no match, YouTube Music’s native lyrics remain available when provided.

## Voice search

Press **M** or click the microphone next to the search bar, then say a song, artist, or album. YTPlay pauses playback while listening. Voice search needs microphone access and a browser with speech recognition support.

While the microphone is open:

- **Tab** cycles the recognition language: Hindi, English, Spanish, Korean, Japanese, French, Arabic, Portuguese, German, or Chinese.
- **Space** toggles Hinglish output. It’s on by default: if the recognized query contains Devanagari, YTPlay requests Roman transliteration before searching. If that request fails, it uses the original text.
- **Esc** cancels voice search.

## Install or test an unpacked build

1. Clone the repository or extract the extension ZIP.
2. In Chrome, open `chrome://extensions` and enable **Developer mode**.
3. Click **Load unpacked** and select the folder containing `manifest.json`.
4. Open YouTube Music, or refresh an already-open tab. After replacing the unpacked files with a new build, click **Reload** on YTPlay’s extension card and refresh the music tab once.

## Permissions and data

- **Storage:** Seek distance and double-tap behavior are saved locally in the Chrome profile (`chrome.storage.local`), not synced between devices. The Hinglish toggle is stored separately in YouTube Music’s `localStorage`.
- **Lyrics:** YTPlay sends the track title and artist to `lrclib.net` to find lyrics. The player identity and clock used for highlighting and seeking are read on the page.
- **Voice search:** Recognition uses the browser’s Web Speech API. When Hinglish transliteration is needed, the recognized text is sent to `translate.googleapis.com`. The resulting search runs on YouTube Music.

## Test and package

From the repository root, with Node.js (CI uses 24), npm, and Python 3.8+:

```sh
npm test               # Run the Node tests; no npm install required
npm run package:store  # Build dist/YTPlay-<manifest version>.zip
```

For a playback smoke test, save a 5-second seek distance with double-tap off and tap each arrow several times. Then open Lyrics on a song with timestamps, let it advance to the next song, and try a manual skip. Check that the **audio position** does not jump on its own and that clicking an in-range lyric seeks within the current song.

The [GitHub Actions workflow](.github/workflows/store-zip.yml) is configured to run the tests and package the ZIP on pushes to `main` or via **Run workflow**. Download the ZIP from the successful run’s **Artifacts** section. For a new release, keep `version` in `manifest.json` and `package.json` in sync. **Packaging does not upload to or publish on the Chrome Web Store.**

### Verify a GitHub build

1. Open **Actions → Build Chrome Web Store ZIP** and select the run for your commit on `main`. To repeat the test without changing code, choose **Run workflow → main**.
2. Check that the tests, packaging step, and artifact upload all pass. Download `YTPlay-3.1.0.zip` (or the filename matching the manifest version) from **Artifacts**.
3. Extract the ZIP into a fresh folder and load that folder as an unpacked extension. The manifest belongs at the archive root. Test both a manual skip and an automatic song change before submitting the ZIP yourself.

## License

[MIT](LICENSE)
