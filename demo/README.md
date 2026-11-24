# Commit Devpost demo

The [continuous phone walkthrough](phone-walkthrough/README.md) is the review cut with the full organizer screen and page transitions.

The cut runs **2:44**. `commit-devpost-final.mp4` is the provisional review master. `commit-devpost-visual-cut.mp4` contains the same locked visuals and silent AAC audio. The storyboard uses the current approved Commit UI and separately labeled real OpenAI and PayPal Sandbox evidence. The merchant result is a simulation.

The browser screenshots are retained product evidence, edited into shots. The opener and end card use the current warm Commit palette and Plus Jakarta Sans. The merchant dashboard and its result were recaptured locally after verifying the same 8% scenario. The historical Sandbox visual is a crop of a read-only Commit receipt, with participant names outside the crop.

| File | Use |
| --- | --- |
| `source-inventory.md` | Sources, provenance and permissible claims |
| `shot-list.md` | Clip order, screen and on-screen text |
| `timeline.md` | Exact time and voice slot for each scene |
| `narration.md` | Script for the 11 voice files |
| `captions.srt` | Provisional English captions with two lines per cue at most |
| `claims-check.md` | Evidence and required qualifications for public claims |
| `export-command.txt` | Visual export and narration commands |
| `index.html`, `composition.css`, `composition.js`, `timeline-data.js` | Local HyperFrames composition and edit data |
| `render-demo.mjs` | Playwright frame capture, H.264/AAC export and narration integration |
| `clips/` | Individual H.264 visual clips, one per shot |
| `assets/` | Browser frames, derived Sandbox crops, local font, Commit icon and GSAP runtime |

Run the commands in `export-command.txt` from the repository root. The renderer uses desktop Chrome through Playwright. On this PC it finds Playwright in the retained workflow harness and FFmpeg in `.staging/devpost-tooling`. `COMMIT_DEMO_PLAYWRIGHT` and `COMMIT_DEMO_FFMPEG` can supply other local paths. The font license is in `assets/OFL-Plus-Jakarta-Sans.txt`. The GSAP file retains its GreenSock copyright and standard-license notice. Product imagery is from Commit’s retained browser evidence.

Put the supplied `voice-01.mp3` through `voice-11.mp3` in `demo/voice/`, or set `COMMIT_DEMO_VOICE_DIR`. Run `node demo/render-demo.mjs --voice` to mux the tracks into the final master using the existing visual cut. Short voice clips get silence to the end of their slots. Longer clips are reported for adjustment. Sync the captions to the recorded speech before uploading the SRT or using `--captions` to burn it into the video.
