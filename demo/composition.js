const root = document.getElementById('commit-demo');
const timeline = gsap.timeline({paused:true});
const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const img = (name, alt = '') => `<img src="assets/${escape(name)}.png" alt="${escape(alt)}">`;

function header(label){
  return `<header class="scene-header"><div class="brand">${img('commit-icon')}<span>Commit</span></div>${label ? `<div class="source-label">${escape(label)}</div>` : ''}</header>`;
}

function panel(name, width, crop, focus){
  const emphasis = focus ? `<span class="focus-ring" aria-hidden="true" style="left:${focus[0]*100}%;top:${focus[1]*100}%;width:${focus[2]*100}%;height:${focus[3]*100}%"></span>` : '';
  if(!crop) return `<div class="panel" style="width:${width}px"><img src="assets/${escape(name)}.png" alt="${escape(name)}" width="${width}">${emphasis}</div>`;
  const [x,y,w,h] = crop;
  const scale = width/w;
  return `<div class="panel cropped" data-layout-ignore style="width:${width}px;height:${h*scale}px"><img src="assets/${escape(name)}.png" alt="${escape(name)}" style="width:${390*scale}px;left:${-x*scale}px;top:${-y*scale}px"></div>`;
}

function editorial(shot){
  if(shot.layout==='desktop') return `<div class="desktop"><h1>${escape(shot.title)}</h1>${panel(shot.screen,1230)}</div>`;
  const copy = `<div class="copy"><h1>${escape(shot.title)}</h1>${shot.source?`<p class="source">${escape(shot.source)}</p>`:''}${shot.quote?`<p class="quote">${escape(shot.quote)}</p>`:''}</div>`;
  const evidence = shot.layout==='proof' ? `<div class="receipt">${img('sandbox-receipt-title','Historical Commit confirmation heading and Sandbox disclosure')}${img('sandbox-receipt-total','Historical captured total of $1,393.80')}</div>` :
    shot.screens ? shot.screens.map(name=>panel(name,395)).join('') : panel(shot.screen,shot.width ?? 1015,shot.crop,shot.focus);
  return `<div class="split">${copy}<div class="evidence">${evidence}</div></div>`;
}

const participants = [['Quinn','Private room'],['Mina','Spending limit'],['Noah','Equipment rental'],['Tess','Shared bedroom']];
const people = () => `<div class="people">${participants.map(([name,need])=>`<div class="person"><div class="avatar">${name[0]}</div><div><strong>${name}</strong><span>${need}</span></div></div>`).join('')}</div>`;

function diagram(agreed){
  const yValues = [99,245,391,537];
  const paths = yValues.map((y,index)=>agreed
    ? `<path d="M278 ${y} C338 ${y} 356 ${251+index*38} 418 ${251+index*38}"/>`
    : `<path d="M278 ${y} C393 ${y} 475 ${131+index*121} 596 ${131+index*121}"/>`).join('');
  const markers = yValues.map((_,index)=>`<circle cx="604" cy="${131+index*121}" r="9" fill="#faf6ef" stroke="#a64b1f" stroke-width="4"/>`).join('');
  return `<div class="diagram"><svg viewBox="0 0 950 640" aria-hidden="true"><g fill="none" stroke="${agreed?'#556242':'#a64b1f'}" stroke-width="4" stroke-linecap="round" ${agreed?'':'stroke-dasharray="8 12"'}>${paths}</g>${agreed?'<path d="M704 306 H719" stroke="#556242" stroke-width="4"/>':markers}</svg>${people()}${agreed?'<div class="agreement"><b>Commit agreement</b><ul><li>Benefits</li><li>Shares</li><li>Private boundaries</li><li>4 separate yeses</li></ul></div>':''}<div class="endpoint"><strong>PayPal</strong><small>${agreed?'Checkout ready':'Checkout'}</small></div></div>`;
}

function opener(){
  return `<div class="intro"><section class="intro-phase blocked"><div class="copy"><h1>Four interested people <strong>≠ one buyer.</strong></h1><p>Before checkout, the group has to agree.</p></div>${diagram(false)}</section><section class="intro-phase agreed"><div class="copy"><h1>One shared <strong>agreement.</strong></h1><p>Each person agrees to what they get and what they pay.</p></div>${diagram(true)}</section></div>`;
}

function closing(){
  return '<div class="closing"><div class="closing-line" aria-hidden="true"><span></span><span></span><span></span><span></span><i></i></div><h1>Commit turns blocked group intent into <strong>checkout.</strong></h1><p>AI handles ambiguity. Commit protects agreement. PayPal handles the money.</p></div>';
}

function arrive(target, time, from, duration, ease){
  gsap.set(target,{opacity:0});
  timeline.fromTo(target,{opacity:0,...from},{opacity:1,x:0,y:0,scale:1,duration,ease,immediateRender:false},time);
}

let start = 0;
let shotIndex = 0;
for(const scene of COMMIT_DEMO){
  for(const shot of scene.shots){
    const node = document.createElement('article');
    node.className = 'shot';
    node.id = `shot-${shot.id}`;
    node.dataset.start = start;
    node.dataset.duration = shot.seconds;
    node.dataset.trackIndex = '0';
    node.dataset.layout = shot.layout ?? 'mobile';
    node.dataset.shot = shot.id;
    node.style.zIndex = ++shotIndex;
    const content = shot.layout==='intro'?opener():shot.layout==='end'?closing():editorial(shot);
    node.innerHTML = `<div class="scene-content">${header(shot.label)}${content}</div>`;
    root.append(node);
    if(start===0){
      timeline.set(node,{opacity:1},0);
    }else{
      timeline.fromTo(node,{opacity:0},{opacity:1,duration:.24,ease:'sine.inOut',immediateRender:false},start);
    }
    if(shot.layout==='intro'){
      const blocked = node.querySelector('.blocked');
      const agreed = node.querySelector('.agreed');
      [...blocked.querySelectorAll('.person')].forEach((person,i)=>arrive(person,.16+i*.12,{x:-35},.62,'power3.out'));
      arrive(blocked.querySelector('svg'),.41,{x:-18},.65,'sine.out');
      arrive(blocked.querySelector('.endpoint'),.72,{scale:.95},.55,'back.out(1.2)');
      timeline.fromTo(agreed,{opacity:0},{opacity:1,duration:.5,ease:'sine.inOut',immediateRender:false},6.1);
      arrive(agreed.querySelector('.copy'),6.42,{y:29},.65,'power3.out');
      arrive(agreed.querySelector('svg'),6.5,{x:-15},.7,'sine.out');
      arrive(agreed.querySelector('.agreement'),6.65,{scale:.9},.7,'back.out(1.1)');
      arrive(agreed.querySelector('.endpoint'),7.2,{x:20},.65,'power2.out');
    }else{
      const timings = [
        [node.querySelector('.copy,.closing h1,.desktop h1'),.19,{y:22},.48,'power3.out'],
        [node.querySelector('.evidence,.desktop .panel,.closing p'),.24,{x:19},.52,'sine.out'],
        [node.querySelector('.source-label,.closing-line'),.16,{y:-8},.33,'power2.out'],
        [node.querySelector('.focus-ring'),.35,{scale:1.02},.44,'sine.out']
      ];
      for(const [element,offset,from,duration,ease] of timings){if(element) arrive(element,start+offset,from,duration,ease);}
    }
    start += shot.seconds;
  }
}
if(start!==Number(root.dataset.duration)) throw new Error('The scene durations must match the composition.');
window.__timelines = {'commit-demo':timeline};
window.commitDemo = {seek(seconds){timeline.totalTime(Math.min(seconds,timeline.totalDuration()),false);}, duration:start};
window.commitDemo.seek(0);
