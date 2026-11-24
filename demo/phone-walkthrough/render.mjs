import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const demo = resolve(here, '..');
const root = resolve(demo, '..');
const raw = join(root, '.staging', 'devpost-phone-cut');
const work = join(raw, 'render');
const output = join(here, 'commit-devpost-phone-walkthrough.mp4');
const bundled = join(root, '.staging', 'devpost-tooling', 'ffmpeg.exe');
const ffmpeg = process.env.COMMIT_DEMO_FFMPEG || (existsSync(bundled) ? bundled : 'ffmpeg');
const fps = 30;
const frames = ['consumer', 'merchant'];
const recordings = Object.fromEntries(await Promise.all(frames.map(async kind => [
  kind, JSON.parse(await readFile(join(raw, kind + '-frames', 'recording.json'), 'utf8'))
])));
const consumerDirectory = join(raw, 'consumer-frames');
const sourceFrames = await readFile(join(consumerDirectory, 'frames.ffconcat'), 'utf8');
const maxUnchangedSeconds = 6;
// Frame numbers are from the visual audit of the retained organizer recording.
const loadingFrames = new Set([1, 73, 100, 107, 108, 109, 112, 119]);
const screenFrames = Array.from(sourceFrames.matchAll(/file '(\d+\.jpg)'\noption framerate 1000\nduration ([\d.]+)/g),
  ([, file, seconds], index) => ({
    file, rawSeconds: Number(seconds),
    editedSeconds: loadingFrames.has(index) ? 0 : Math.min(Number(seconds), maxUnchangedSeconds)
  }));
assert.equal(screenFrames.length, 121, 'Review the loading frames again after a recapture');
const retained = screenFrames.filter(frame => frame.editedSeconds > 0);
const editedFrames = ['ffconcat version 1.0',
  ...retained.flatMap(frame => ["file '" + frame.file + "'", 'option framerate 1000', 'duration ' + frame.editedSeconds.toFixed(3)]),
  "file '" + retained.at(-1).file + "'", 'option framerate 1000', ''
].join('\n');
const editedDuration = retained.reduce((total, frame) => total + frame.editedSeconds, 0);
const editedTime = rawSeconds => {
  let elapsed = 0;
  for (const frame of screenFrames) {
    elapsed += Math.min(rawSeconds, frame.editedSeconds);
    rawSeconds -= frame.rawSeconds;
    if (rawSeconds <= 0) break;
  }
  return elapsed;
};
const consumerSeconds = 101;
const phone = { x: 1024, y: 34, width: 468, height: 1012 };
const desktop = { x: 192, y: 98, width: 1536, height: 960 };
const reviewed = join(root, '.staging', 'phone-walkthrough-final-2026-11-12');
const stills = {
  blocker: join(reviewed, 'blocked-owner.png'),
  ai: join(demo, 'assets', 'openai-live-rooms.png'),
  paypal: join(root, 'docs', 'assets', 'canonical-february-2026-11-07', 'screens', '13-confirmed.png')
};
const shots = [
  { id: 'intro', seconds: 15 },
  { id: 'consumer', seconds: consumerSeconds, frame: phone, label: 'Organizer walkthrough · simulated payments',
    title: 'Four people.\nOne purchase.', body: 'Follow Quinn from private needs to the final group receipt.' },
  { id: 'blocker', seconds: 5, frame: phone, label: 'Separate group · private requirements',
    title: 'A requirement\ncan stop checkout.', body: 'Three people accepted. A private bathroom requirement still blocks this group.' },
  { id: 'ai', seconds: 6, frame: phone, label: 'Separate live OpenAI test',
    title: 'AI asks the\nnext question.', body: 'The draft keeps the hard cap and asks which room requirement to use.' },
  { id: 'paypal', seconds: 7, frame: phone, label: 'PayPal Sandbox · verified historical run',
    title: 'Four captures\nverified.', body: '$1,393.80 in Sandbox test payments. Retained Commit receipt.' },
  { id: 'merchant', seconds: 18, frame: desktop, label: 'Merchant Studio · separate scenario estimate' },
  { id: 'end', seconds: 11 }
];
const total = shots.reduce((sum, shot) => sum + shot.seconds, 0);
assert.equal(total, 163);

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-y', ...args], {
      cwd: work, windowsHide: true, stdio: ['ignore', 'ignore', 'pipe']
    });
    let error = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', chunk => { error = (error + chunk).slice(-6000); });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(error || 'ffmpeg exited ' + code)));
  });
}

async function backgrounds() {
  const playwright = process.env.COMMIT_DEMO_PLAYWRIGHT || join(
    root, '.staging', 'workflow-continuity-2026-11-07', 'browser', 'node_modules', 'playwright', 'index.mjs');
  const { chromium } = await import(pathToFileURL(playwright).href);
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-extensions'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
    await page.goto(pathToFileURL(join(here, 'frame.html')).href);
    await page.evaluate(() => document.fonts.ready);
    for (const shot of shots.filter(item => item.frame)) {
      await page.evaluate(({ label, title, body, wide }) => {
        document.body.classList.toggle('wide', wide);
        document.querySelector('.tag').textContent = label;
        document.querySelector('h1').textContent = title ?? '';
        document.querySelector('.source').textContent = body ?? '';
        const copy = document.querySelector('.copy').getBoundingClientRect();
        const screen = document.querySelector('.screen').getBoundingClientRect();
        if (wide ? copy.bottom >= screen.top : copy.right >= screen.left || copy.bottom >= 1080) {
          throw new Error('Editorial copy overlaps the recording');
        }
      }, { ...shot, wide: shot.id === 'merchant' });
      await page.screenshot({ path: join(work, 'frame-' + shot.id + '.png') });
    }
  } finally {
    await browser.close();
  }
}

async function renderShot(shot) {
  const name = shot.id + '.mp4';
  const args = ['-filter_complex_threads', '2'];
  if (shot.frame) {
    args.push('-loop', '1', '-framerate', String(fps), '-i', 'frame-' + shot.id + '.png');
    if (recordings[shot.id]) {
      const file = shot.id === 'consumer' ? 'edited.ffconcat' : 'frames.ffconcat';
      args.push('-f', 'concat', '-safe', '0', '-i', join(raw, shot.id + '-frames', file));
    } else {
      args.push('-loop', '1', '-framerate', String(fps), '-i', stills[shot.id]);
    }
    const { x, y, width, height } = shot.frame;
    const sourceSeconds = shot.id === 'consumer' ? editedDuration : recordings[shot.id]?.duration;
    const ratio = sourceSeconds ? shot.seconds / sourceSeconds : 1;
    const fit = `scale=${width}:${height}:force_original_aspect_ratio=decrease:force_divisible_by=2`;
    args.push('-filter_complex', `[1:v]setpts=${ratio.toFixed(8)}*PTS,${fit},setsar=1,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2:color=0xfaf6ef,fps=30,tpad=stop_mode=clone:stop_duration=1[screen];[0:v][screen]overlay=${x}:${y}:eof_action=repeat:shortest=1,format=yuv420p[out]`, '-map', '[out]');
  } else {
    args.push('-i', join(demo, 'clips', name), '-map', '0:v', '-vf', 'format=yuv420p');
  }
  args.push('-an', '-r', String(fps), '-frames:v', String(shot.seconds * fps),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-threads', '3',
    '-video_track_timescale', '30000', '-pix_fmt', 'yuv420p',
    '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', name);
  await run(args);
  console.log('Composed', shot.id);
}

const mark = label => {
  const entry = recordings.consumer.marks.find(item => item.label === label);
  assert.ok(entry, 'Missing recording chapter ' + label);
  return Math.round(15 + editedTime(entry.seconds) * consumerSeconds / editedDuration);
};
const voice = [
  [0, 'Before checkout', 'Four friends want the same stay. Each needs something different, and nobody wants to front the whole purchase. PayPal can process payment once there is a transaction. Commit helps the group agree on what each person gets and pays.'],
  [15, 'Quinn’s private needs', 'We follow Quinn, the organizer, on one screen. Quinn enters a private room requirement and a hard spending limit. Commit turns those words into structured needs that Quinn can review. The spending limit stays private.'],
  [mark('assign-benefits'), 'One agreement', 'Quinn assigns each room and adds equipment rental for the person who needs it. The four shares are 405, 405, 350 and 295 dollars. The group reviews and accepts those exact terms before anybody can start payment approval.'],
  [mark('group-approval-stage'), 'Approval and verification', 'Once all four accept, Quinn reviews the exact 405 dollar share and approves a simulated hold. Back in Commit, the payment is still being checked. A buyer approval and a verified hold are two separate states. The group screen updates to one verified hold when Quinn’s approval is verified. The other participants approve their own amounts in separate sessions, and their progress updates here.'],
  [mark('ready-to-finalize'), 'Final review and confirmation', 'All four holds are verified. Quinn reviews the four charges and explicitly finalizes the group payment. Commit confirms 1,455 dollars after all four simulated captures succeed.'],
  [116, 'Separate group', 'An unmet private bathroom requirement blocks checkout in this separate group.'],
  [121, 'Live OpenAI test', 'In a separate live OpenAI test, Commit asks which room requirement to keep.'],
  [127, 'Verified Sandbox run', 'In the historical PayPal Sandbox run, four verified captures totaled 1,393 dollars and 80 cents.'],
  [134, 'Merchant Studio', 'Merchant Studio shows anonymous group demand. An eight percent scenario makes one group feasible and leaves another blocked. That is 1,368 dollars of modeled PayPal volume and 32 dollars in discount cost.'],
  [152, 'Close', 'AI handles ambiguity. Commit protects the agreement. People authorize the payment, and PayPal handles the money.']
].map(([start, title, copy], index) => ({ start, title, copy, file: 'voice-' + String(index + 1).padStart(2, '0') + '.mp3' }));
for (const [index, slot] of voice.entries()) {
  slot.end = voice[index + 1]?.start ?? total;
  assert.ok(slot.end > slot.start, 'Voice slots must be sequential');
}

function timestamp(seconds, withMillis = false) {
  const ms = Math.round(seconds * 1000);
  const padded = number => String(number).padStart(2, '0');
  const base = padded(Math.floor(ms / 60000)) + ':' + padded(Math.floor(ms / 1000) % 60);
  return withMillis ? '00:' + base + ',' + String(ms % 1000).padStart(3, '0') : base;
}

async function documents() {
  const timeline = ['# Voiceover for the continuous phone cut', '', 'Record one MP3 per slot. Captions use these scene timings until the spoken track is available.', ''];
  const captions = [];
  for (const slot of voice) {
    timeline.push(`## ${slot.file} · ${timestamp(slot.start)}–${timestamp(slot.end)} · ${slot.title}`, '', slot.copy, '');
    const words = slot.copy.split(' ');
    const groups = [];
    let group = [];
    for (const word of words) {
      if (group.length && [...group, word].join(' ').length > 76) {
        groups.push(group);
        group = [];
      }
      group.push(word);
    }
    if (group.length) groups.push(group);
    let offset = 0;
    for (const chunk of groups) {
      const start = slot.start + offset / words.length * (slot.end - slot.start);
      offset += chunk.length;
      const end = slot.start + offset / words.length * (slot.end - slot.start);
      const lines = chunk.reduce((list, word) => {
        if (!list.length || list.at(-1).length + word.length + 1 > 40) list.push(word);
        else list[list.length - 1] += ' ' + word;
        return list;
      }, []);
      if (lines.length === 3) {
        // Keep long captions at two balanced lines without changing the spoken text.
        const split = Math.ceil(chunk.length / 2);
        lines.splice(0, 3, chunk.slice(0, split).join(' '), chunk.slice(split).join(' '));
      }
      captions.push(`${captions.length + 1}\n${timestamp(start, true)} --> ${timestamp(end, true)}\n${lines.join('\n')}`);
    }
  }
  await writeFile(join(here, 'narration.md'), timeline.join('\n'));
  await writeFile(join(here, 'captions.srt'), captions.join('\n\n') + '\n');
}

await mkdir(work, { recursive: true });
await documents();
if (!process.argv.includes('--voice')) {
  await writeFile(join(consumerDirectory, 'edited.ffconcat'), editedFrames);
  await backgrounds();
  for (const shot of shots) await renderShot(shot);
  await writeFile(join(work, 'edit.ffconcat'), shots.map(shot => "file '" + shot.id + ".mp4'").join('\n') + '\n');
}
const args = ['-f', 'concat', '-safe', '0', '-i', 'edit.ffconcat'];
if (process.argv.includes('--voice')) {
  const voiceDir = process.env.COMMIT_PHONE_VOICE_DIR || join(here, 'voice');
  for (const slot of voice) args.push('-i', join(voiceDir, slot.file));
  const filters = voice.map((slot, index) =>
    `[${index + 1}:a]aresample=48000,aformat=channel_layouts=stereo,apad,atrim=duration=${slot.end - slot.start},asetpts=PTS-STARTPTS[v${index}]`);
  filters.push(voice.map((_, index) => `[v${index}]`).join('') + `concat=n=${voice.length}:v=0:a=1[voice]`);
  args.push('-filter_complex', filters.join(';'), '-map', '0:v:0', '-map', '[voice]');
} else {
  args.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000', '-map', '0:v:0', '-map', '1:a:0');
}
args.push('-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', String(total), '-movflags', '+faststart', output);
await run(args);
console.log('Exported', timestamp(total), output);
