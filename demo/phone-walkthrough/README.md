# Commit demo · continuous phone cut

[Review the 2:43 video](commit-devpost-phone-walkthrough.mp4). From 0:15 to 1:56, the viewer stays in Quinn’s organizer session on the same 390 × 844 Chrome phone viewport. The edit uses the full viewport throughout, removes loading placeholders, and shortens waits on unchanged frames. The video begins with the group already joined. Other members accept terms and approve their test shares in separate sessions outside the recording. Their progress appears on Quinn’s screen.

The organizer run uses the local Needs interpreter and simulated payments in an in-memory database. The four shares total $1,455 when held and when captured. The full-screen evidence that follows is labeled by source.

| Time | Screen | Evidence |
| --- | --- | --- |
| 0:00–0:15 | Problem opener | Retained Commit explainer animation |
| 0:15–1:56 | Organizer walkthrough | New Chrome recording of private needs, item assignment, agreement acceptance, test approval, hold verification, final review, and confirmation |
| 1:56–2:01 | Private requirement blocks checkout | Retained full viewport from a separate fictional group |
| 2:01–2:07 | Conflicting room requirements | Retained full viewport from a separate live OpenAI test |
| 2:07–2:14 | $1,393.80 verified captures | Full Commit receipt from the separate historical PayPal Sandbox run |
| 2:14–2:32 | Merchant Studio | New desktop recording of the 8% simulation. One group becomes feasible, $1,368 in modeled incremental PayPal volume, $32 discount cost |
| 2:32–2:43 | Closing card | Retained Commit closing animation |

[Narration slots](narration.md) and [provisional captions](captions.srt) follow this cut. The review export has a silent AAC track. Add the numbered narration MP3s under `demo/phone-walkthrough/voice/`, then run `node demo/phone-walkthrough/render.mjs --voice` from the repository root. Match captions to the recorded speech before publishing.

To regenerate the visual cut from the recorded frames, run `node demo/phone-walkthrough/render.mjs`. The frame and event recordings are under `.staging/devpost-phone-cut/`. The retained browser fixtures and evidence are listed in [the demo source inventory](../source-inventory.md).
