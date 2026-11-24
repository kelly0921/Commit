import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {existsSync} from 'node:fs';
import {copyFile, link, mkdir, mkdtemp, writeFile} from 'node:fs/promises';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import './timeline-data.js';

const project = dirname(fileURLToPath(import.meta.url));
const repo = resolve(project,'..');
const work = join(repo,'.staging','devpost-render');
const clips = join(project,'clips');
const fps = 30;
const scenes = COMMIT_DEMO;
const options = new Set(process.argv.slice(2));
const bundledFfmpeg = join(repo,'.staging','devpost-tooling','ffmpeg.exe');
const ffmpeg = process.env.COMMIT_DEMO_FFMPEG || (existsSync(bundledFfmpeg)?bundledFfmpeg:'ffmpeg');
const visual = join(project,'commit-devpost-visual-cut.mp4');
const final = join(project,'commit-devpost-final.mp4');
const voiceDir = process.env.COMMIT_DEMO_VOICE_DIR || join(project,'voice');

let cursor = 0;
const shots = scenes.flatMap((scene,index)=>{
  scene.start = cursor;
  scene.slot = `voice-${String(index+1).padStart(2,'0')}.mp3`;
  const sceneShots = scene.shots.map(shot=>{
    const shotStart = cursor;
    cursor += shot.seconds;
    return {...shot,start:shotStart,slot:scene.slot};
  });
  scene.duration = cursor - scene.start;
  return sceneShots;
});
const duration = cursor;
assert.ok(duration>=155 && duration<=165);

function run(args,{capture=false,permitFailure=false}={}){
  return new Promise((resolve,reject)=>{
    const child = spawn(ffmpeg,['-hide_banner',...args],{cwd:project,stdio:['ignore','ignore','pipe'],windowsHide:true});
    let output = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data',part=>{output+=part;});
    child.on('error',reject);
    child.on('close',code=>{
      if(code!==0&&!permitFailure) reject(Error(output.trim()||`FFmpeg exited ${code}`));
      else resolve(capture?output:undefined);
    });
  });
}
const timestamp = seconds => `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
const captionTime = seconds => {
  const ms = Math.round(seconds*1000);
  const units = [Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60];
  return units.map(n=>String(n).padStart(2,'0')).join(':')+','+String(ms%1000).padStart(3,'0');
};
const clip = shot=>join(clips,`${shot.id}.mp4`);
const concat = files=>files.map(path=>`file '${path.replaceAll('\\','/').replaceAll("'","'\\''")}'`).join('\n')+'\n';

function wrap(text){
  const lines = [];
  for(const word of text.split(/\s+/)){
    const last = lines.length-1;
    if(last>=0&&lines[last].length+word.length+1<=42) lines[last]+=' '+word;
    else lines.push(word);
  }
  return lines;
}

async function writeDocuments(){
  const timelineRows = scenes.map(s=>`| ${timestamp(s.start)}–${timestamp(s.start+s.duration)} | ${s.duration} s | ${s.title} | ${s.slot} |`);
  const shotRows = shots.map(s=>{
    const source = s.screens?.map(x=>`${x}.png`).join(', ') ?? (s.screen?`${s.screen}.png`:s.layout==='proof'?'sandbox-receipt-title.png, sandbox-receipt-total.png':'Animated editorial composition');
    return `| ${timestamp(s.start)}–${timestamp(s.start+s.seconds)} | \`${s.id}.mp4\` | ${s.title??(s.layout==='intro'?'Four interested people ≠ one buyer.':'Commit turns blocked group intent into checkout.')} | ${s.label??'Illustration'} | ${source} |`;
  });
  const narration = scenes.map(s=>`## ${s.slot} · ${timestamp(s.start)}–${timestamp(s.start+s.duration)} · ${s.title}\n\n${s.narration.join('\n\n')}\n`);
  let number = 0;
  const subtitles = scenes.flatMap(s=>{
    const chunks = s.narration.flatMap(text=>{
      const lines = wrap(text), pairs=[];
      for(let i=0;i<lines.length;i+=2) pairs.push(lines.slice(i,i+2));
      return pairs;
    });
    const lengths = chunks.map(chunk=>chunk.join(' ').length+12);
    const scale = (s.duration-.36)/lengths.reduce((a,b)=>a+b,0);
    let at = s.start+.18;
    return chunks.map((lines,index)=>{
      const until=at+lengths[index]*scale;
      const cue=`${++number}\n${captionTime(at)} --> ${captionTime(until-.055)}\n${lines.join('\n')}`;
      at=until;
      return cue;
    });
  });
  const files = {
    'timeline.md':`# Commit demo timeline\n\nExact running time ${timestamp(duration)}. The voice slots follow the visual cut.\n\n| Time | Length | Scene | Voice file |\n| --- | --- | --- | --- |\n${timelineRows.join('\n')}\n`,
    'shot-list.md':`# Commit demo shot list\n\nClips are in \`demo/clips/\`. Browser captures are presented as a timed sequence. Editorial framing preserves the relevant UI and its evidence labels.\n\n| Time | Clip | On-screen takeaway | Evidence label | Visual source |\n| --- | --- | --- | --- | --- | --- |\n${shotRows.join('\n')}\n`,
    'narration.md':`# Commit demo narration\n\nRecord one MP3 per section. Leave a short lead-in and fit the spoken line within its slot. The captions are provisional until the final recording is available.\n\n${narration.join('\n')}`,
    'captions.srt':subtitles.join('\n\n')+'\n',
    'export-command.txt':'Run from the repository root.\n\nBuild the visuals and silent AAC master:\nnode demo/render-demo.mjs\n\nIntegrate scene voice files from demo/voice without rendering visuals again:\nnode demo/render-demo.mjs --voice\n\nOptional burned captions, using the final voice tracks:\nnode demo/render-demo.mjs --voice --captions\n'
  };
  await Promise.all(Object.entries(files).map(([name,contents])=>writeFile(join(project,name),contents)));
}

async function renderVisuals(){
  const staged = join(repo,'.staging','workflow-continuity-2026-11-07','browser','node_modules','playwright','index.mjs');
  const browserModule = process.env.COMMIT_DEMO_PLAYWRIGHT || (existsSync(staged)?staged:null);
  const {chromium} = await import(browserModule?pathToFileURL(resolve(browserModule)).href:'playwright');
  const browser = await chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files','--disable-extensions','--force-color-profile=srgb']});
  try {
    const page = await browser.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:1});
    const failures = [];
    page.on('pageerror',error=>failures.push(error.message));
    await page.route(/^https?:/,route=>route.abort());
    await page.goto(pathToFileURL(join(project,'index.html')).href);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all(Array.from(document.images,image=>image.decode()));
    });
    assert.deepEqual(failures,[]);
    assert.equal(await page.evaluate(()=>window.commitDemo.duration),duration);
    await mkdir(clips,{recursive:true});
    const frameRoot = await mkdtemp(join(work,'frames-'));
    const encode = [];
    for(const shot of shots){
      const frames = join(frameRoot,shot.id);
      await mkdir(frames,{recursive:true});
      const firstPart = shot.layout==='intro'?45:25;
      const animatedFrames = shot.layout==='intro'?255:firstPart;
      let previous;
      for(let frame=0;frame<animatedFrames;frame++){
        const path = join(frames,`${String(frame).padStart(5,'0')}.jpg`);
        if(shot.layout==='intro'&&frame>=firstPart&&frame<180){
          // The graphic is at rest. Reuse the stable image without seeking the browser.
          try {await link(previous,path);}catch{await copyFile(previous,path);}
        }else{
          await page.evaluate(seconds=>window.commitDemo.seek(seconds),(shot.start*fps+frame)/fps);
          await page.screenshot({path,type:'jpeg',quality:96});
          previous = path;
        }
      }
      const testFrame = shot.start+(shot.layout==='intro'?8.46:.8);
      const boxes = await page.evaluate(({time,id})=>{
        window.commitDemo.seek(time);
        const item=document.getElementById(`shot-${id}`);
        return Array.from(item.querySelectorAll('h1,.panel,.receipt,.source-label,.diagram')).filter(el=>{
          const phase=el.closest('.intro-phase');
          return !phase||phase.classList.contains('agreed');
        }).map(el=>{
          const r=el.getBoundingClientRect();
          return {label:el.className||el.textContent,x:r.left,y:r.top,right:r.right,bottom:r.bottom};
        });
      },{time:testFrame,id:shot.id});
      for(const box of boxes) assert.ok(box.x>=0&&box.y>=0&&box.right<=1920.01&&box.bottom<=1080.01,JSON.stringify({shot:shot.id,box}));
      await page.screenshot({path:join(work,`qa-${shot.id}.jpg`),type:'jpeg',quality:91});
      const hold = (shot.seconds*fps-animatedFrames)/fps;
      const filter=`tpad=stop_mode=clone:stop_duration=${hold},scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=pc:out_range=tv,format=yuv420p`;
      const args=['-loglevel','error','-y','-framerate',String(fps),'-i',join(frames,'%05d.jpg'),'-vf',filter,'-frames:v',String(shot.seconds*fps),'-c:v','libx264','-preset','veryfast','-crf','17','-threads','3','-color_range','tv','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-an','-movflags','+faststart',clip(shot)];
      const pending = run(args).then(()=>({ok:true}),error=>({ok:false,error}));
      encode.push(pending);
      if(encode.length>=3){const done=await encode.shift();if(!done.ok)throw done.error;}
      console.log(`Rendered ${shot.id} (${shot.seconds}s).`);
    }
    for(const done of await Promise.all(encode)){if(!done.ok)throw done.error;}
  } finally {await browser.close();}

  const list = join(work,'visual-concat.txt');
  await writeFile(list,concat(shots.map(clip)));
  await run(['-loglevel','error','-y','-f','concat','-safe','0','-i',list,'-f','lavfi','-i','anullsrc=r=48000:cl=stereo','-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-t',String(duration),'-movflags','+faststart',visual]);
}

async function voiceTrack(){
  const files=[];
  for(const scene of scenes){
    const source=join(voiceDir,scene.slot);
    if(!existsSync(source))throw Error(`Missing ${source}`);
    const probe=await run(['-i',source],{capture:true,permitFailure:true});
    const match=probe.match(/Duration: (\d+):(\d+):([\d.]+)/);
    if(!match)throw Error(`Could not read ${scene.slot}`);
    const seconds=Number(match[1])*3600+Number(match[2])*60+Number(match[3]);
    if(seconds>scene.duration+.03)throw Error(`${scene.slot} is ${seconds}s. Its scene allows ${scene.duration}s.`);
    const wave=join(work,scene.slot.replace('.mp3','.wav'));
    await run(['-loglevel','error','-y','-i',source,'-af',`apad,atrim=duration=${scene.duration}`,'-ar','48000','-ac','2',wave]);
    files.push(wave);
  }
  const list=join(work,'voice-concat.txt');
  await writeFile(list,concat(files));
  return list;
}

async function exportFinal(){
  assert.ok(existsSync(visual),'Build the visual cut first.');
  const audio = options.has('--voice')?await voiceTrack():null;
  const burn = options.has('--captions');
  if(!audio&&!burn){await copyFile(visual,final);return;}
  const args=['-loglevel','error','-y','-i',visual];
  if(audio)args.push('-f','concat','-safe','0','-i',audio);
  args.push('-map','0:v:0','-map',audio?'1:a:0':'0:a:0');
  if(burn)args.push('-vf',"subtitles=captions.srt:force_style='FontName=Arial,FontSize=12,MarginV=6,Outline=2,Shadow=0'",'-c:v','libx264','-preset','veryfast','-crf','17','-pix_fmt','yuv420p');
  else args.push('-c:v','copy');
  args.push('-c:a','aac','-b:a','192k','-t',String(duration),'-movflags','+faststart',final);
  await run(args);
}

await mkdir(work,{recursive:true});
await writeDocuments();
if(!options.has('--docs-only')){
  if(!options.has('--voice')&&(!options.has('--captions')||!existsSync(visual))) await renderVisuals();
  await exportFinal();
  console.log(`Exported ${timestamp(duration)} at 1920 × 1080 and ${fps} fps.`);
}
