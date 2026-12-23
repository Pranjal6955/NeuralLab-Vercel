'use strict';
const $ = (selector, root=document)=>root.querySelector(selector);
const $$ = (selector, root=document)=>Array.from(root.querySelectorAll(selector));
const main=$('main'), modal=$('#modal');
const iconPaths={
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.3 7.7-2.5 6.1-6.1 2.5 2.5-6.1Z"/>',
  compare:'<rect x="2.8" y="4" width="7" height="16" rx="1.8"/><rect x="14.2" y="4" width="7" height="16" rx="1.8"/>',
  quiz:'<path d="m1.5 9 10.5-5 10.5 5-10.5 5Zm4 2.2v5.1c4.2 3.4 8.8 3.4 13 0v-5.1m4-2.2v7.7"/>',
  book:'<path d="M12 6.3C9 4 6 3.9 2 4.7v14c4-.8 7-.7 10 1.6 3-2.3 6-2.4 10-1.6v-14c-4-.8-7-.7-10 1.6Zm0 0v14"/>',
  moon:'<path d="M20.7 14.3A9 9 0 0 1 9.7 3.3a9 9 0 1 0 11 11Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
  x:'<path d="m6 6 12 12m-12 0L18 6"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  checked:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 3 3 5-6"/>',
  reset:'<path d="M3.6 10a8.4 8.4 0 1 1 1.6 7M3.5 4.8V10H9"/>',
  play:'<path d="M6 4.5q0-1.7 1.6-.8l12.3 7.45q1.4.85 0 1.7L7.6 20.3q-1.6.9-1.6-.8Z" fill="currentColor" stroke-width="1.3"/>',
  pause:'<path d="M7.5 5v14m9-14v14" stroke-width="4"/>',
  step:'<path d="M4.5 5.5v13l10-6.5Z" fill="currentColor" stroke-width="1.3"/><path d="M19 5.5v13" stroke-width="2.5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
  collapse:'<path d="M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4"/>',
  sliders:'<circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="9" cy="18" r="2"/><path d="M3 6h3m4 0h11M3 12h11m4 0h3M3 18h4m4 0h10"/>',
  neuron:'<circle cx="12" cy="12" r="4"/><path d="M12 3v5m0 8v5M3 12h5m8 0h5M5.5 5.5l3.6 3.6m5.8 5.8 3.6 3.6M5.5 18.5l3.6-3.6m5.8-5.8 3.6-3.6"/>',
  activation:'<path d="M3 18h4c5 0 5-12 10-12h4M12 3v2m0 14v2M3 12h3m12 0h3"/>',
  fnn:'<path d="m6 6 11 6-11 6m0-6h10"/><circle cx="4.5" cy="5" r="2"/><circle cx="4.5" cy="19" r="2"/><circle cx="4.5" cy="12" r="2"/><circle cx="19" cy="12" r="2.5"/>',
  mlp:'<path d="m5 8 5-3m-5 3 5 10m-5-2 5-10m-5 10 5 3m4-14 5 6m-5 8 5-6m-5-1h4M5 8l5 4m0 0-5 4" stroke-width="1.25"/><circle cx="3.5" cy="7.5" r="1.8"/><circle cx="3.5" cy="16.5" r="1.8"/><circle cx="12" cy="4" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="12" cy="20" r="1.8"/><circle cx="20" cy="12" r="2"/>',
  rnn:'<path d="M8 16H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4h12a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-2M8 5l3-3M8 5l3 3"/><circle cx="12" cy="16" r="4"/>',
  lstm:'<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M2 8h20M2 16h3m14 0h3M9 8v5h6v3M15 8v2"/>',
  gru:'<rect x="5" y="4" width="14" height="16" rx="3"/><circle cx="12" cy="12" r="2.8"/><path d="M2 12h7m6 0h7M12 4v5m0 6v5"/>',
  backprop:'<path d="M4 8h11a6 6 0 0 1 0 12H9M9 3 4 8l5 5"/>',
  bptt:'<path d="M3.5 10a8.6 8.6 0 1 1 .8 7M3.5 5v5h5m3.5-3v5l3.5 2.5"/>'
};
function icon(name){
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" aria-hidden="true">${iconPaths[name]}</svg>`;
}
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const tool=(id,name,label,cls='')=>`<button class="icon-btn ${cls}" id="${id}" aria-label="${label}" title="${label}">${icon(name)}</button>`;
function select(id,label,options,selected){
  return `<span class="select"><select id="${id}" aria-label="${label}">${options.map(([val,txt])=>`<option value="${val}" ${val==selected?'selected':''}>${txt}</option>`).join('')}</select>${icon('down')}</span>`;
}
function read(k,fallback){try{return JSON.parse(localStorage.getItem('neuralLab.'+k))??fallback}catch{return fallback}}
function save(k,v){try{localStorage.setItem('neuralLab.'+k,JSON.stringify(v))}catch{}}
let current='mlp', lastLesson='mlp', completed=new Set(read('completed',[])), speed=1;
let frame=-1, timer, playing=false;
let hiddenCount=4, netActivation='ReLU';
let quiz={index:0, answers:[]};
const colors=['blue','purple','green','orange'];
function theme(mode){
  document.documentElement.dataset.theme=mode;
  $('#theme').innerHTML=icon(mode==='dark'?'sun':'moon');
  $('#theme').setAttribute('aria-label',mode==='dark'?'Switch to light mode':'Switch to dark mode');
}
theme(read('theme','light'));
$('#theme').onclick=()=>{
  const mode=document.documentElement.dataset.theme==='dark'?'light':'dark';theme(mode);save('theme',mode);
};
function navigation(){
  $('#lesson-list').innerHTML=groups.map(([title,items])=>`<section class="category"><h2>${title}</h2>${items.map(key=>`
    <a class="lesson-link" href="#${key}" ${key===current?'aria-current="page"':''} title="${lessons[key].title}">${icon(key)}<span>${lessons[key].nav}</span>${completed.has(key)?`<i class="done" aria-label="Completed">${icon('checked')}</i>`:''}</a>`).join('')}</section>`).join('');
  $('#progress').innerHTML=`<div class="split">Your progress<span>${completed.size} / ${ids.length}</span></div><div class="track" role="progressbar" aria-label="Topics completed" aria-valuenow="${completed.size}" aria-valuemin="0" aria-valuemax="${ids.length}"><i style="width:${100*completed.size/ids.length}%"></i></div>`;
  $('.modes a').href='#'+lastLesson;
  $$('.modes a').forEach(a=>{
    if(a.dataset.mode===(ids.includes(current)?'explore':current))a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}
function openMenu(open){
  document.body.classList.toggle('nav-open',open);$('#scrim').hidden=!open;
  $('#open-nav').setAttribute('aria-expanded',open);
  if(open)$('#close-nav').focus();
}
matchMedia('(max-width:900px)').addEventListener('change',()=>openMenu(false));
$('#open-nav').onclick=()=>openMenu(true);
$('#close-nav').onclick=$('#scrim').onclick=()=>{openMenu(false);$('#open-nav').focus()};
$('#lesson-list').onclick=e=>{if(e.target.closest('a'))openMenu(false)};
document.addEventListener('keydown',e=>{
  if(modal.open)return;
  if(e.key==='Escape'){
    if(document.body.classList.contains('nav-open'))$('#close-nav').click();
    else if($('#custom')&&!$('#custom').hidden)toggleEdit(false);
    else if($('.large'))resizeStage();
    else if(frame!==-1)showFrame(-1);
  }
  if(e.key==='Tab' && document.body.classList.contains('nav-open'))trap(e,$('#topics'));
  if(e.key==='Tab' && $('.large'))trap(e,$('.large'));
});
function trap(e,el){
  const items=$$('button,a,input,select,[tabindex="0"]',el).filter(x=>x.getClientRects().length&&!x.disabled);
  const start=items[0], end=items.at(-1);
  if(e.shiftKey&&document.activeElement===start){e.preventDefault();end.focus()}
  else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();start.focus()}
}
function render(){
  stopPlay();frame=-1;
  const key=location.hash.slice(1);
  current=[...ids,'quiz','compare'].includes(key)?key:'mlp';
  if(ids.includes(current))lastLesson=current;
  navigation();openMenu(false);
  if(modal.open)modal.close();
  document.title=(lessons[current]?.title || (current==='quiz'?'Quiz':'Compare networks'))+' · Neural Lab';
  if(current==='compare')renderCompare();
  else if(current==='quiz')renderQuiz();
  else renderLesson();
  window.scrollTo(0,0);
}
window.onhashchange=render;
$('.skip').onclick=e=>{e.preventDefault();main.focus();main.scrollIntoView()};
compactLayout.addEventListener('change',()=>{
  if($('#drawing')){$('#drawing').innerHTML=diagram(current,hiddenCount);showFrame(frame,playing);bindParts()}
});
function renderLesson(){
  selectedPart=null;gateOverrides.clear();resetWeights();exampleWeight=1;updateCount=0;
  const lesson=lessons[current], next=ids[ids.indexOf(current)+1];
  const graph=current==='activation';
  main.innerHTML=`
    <div class="lesson-heading"><h1>${lesson.title}</h1>${lesson.tag?`<span class="tag">${lesson.tag}</span>`:''}</div>
    <p class="intro">${lesson.intro}</p>
    ${graph?activationView():stageView()}
    <section class="explain">
      <h2>How it works</h2>
      <div class="steps ${lesson.steps.length===4?'four':''}">${lesson.steps.map(([head,copy],i)=>{
        const tag=graph?'div':'button';
        return `<${tag} class="step ${colors[i]}" data-stage="${i}"><span class="num">${i+1}</span><span><b>${head}</b>${copy}</span></${tag}>`;
      }).join('')}</div>
    </section>
    <section class="panel example">
      <h2>${lesson.example[0]}</h2>
      <p>${lesson.example[1]}</p>
      ${graph?'':'<div class="experiment"><div class="ranges" id="ranges"></div><div class="result" id="result" aria-live="polite"></div></div>'}
    </section>
    <div class="bottom"><button id="complete" class="btn"></button><div class="row"><button class="flat" id="check">${icon('quiz')}Quick check</button><button class="primary" id="next">${next?'Next · '+lessons[next].nav:'Take the quiz'}</button></div></div>
    ${sourceLine(current)}`;
  if(graph)bindActivation();
  else {bindStage();experiment();bindParts()}
  function updateComplete(){
    const done=completed.has(current);
    $('#complete').classList.toggle('complete',done);
    $('#complete').innerHTML=icon(done?'checked':'check')+(done?'Completed':'Mark complete');
    $('#complete').setAttribute('aria-pressed',done);
  }
  updateComplete();
  $('#complete').onclick=()=>{
    if(completed.has(current))completed.delete(current);else completed.add(current);
    save('completed',[...completed]);updateComplete();navigation();
  };
  $('#next').onclick=()=>location.hash=next||'quiz';
  $('#check').onclick=()=>quickCheck(current);
}
function stageView(){
  return `<div class="panel stage">
    <div class="dots canvas">
      ${!isCircuit(current)?tool('expand','expand','Expand diagram','expand'):''}
      <div id="drawing">${diagram(current,hiddenCount)}</div>
</div>
    <div class="controls">
      <div class="row">
        <button class="primary" id="play">${icon('play')}Play</button>
        <button class="btn" id="step">${icon('step')}Step</button>
        ${tool('reset','reset','Reset animation')}
        <span class="vline"></span>
        ${select('speed','Playback speed',[.5,1,1.5,2].map(n=>[n,n+'×']),speed)}
      </div>
      ${current==='mlp'?`<button class="flat" id="edit" aria-label="Edit network" title="Edit network" aria-expanded="false">${icon('sliders')}<span>Edit network</span></button>`:`<div class="row"><span id="counter"></span>${isCircuit(current)?tool('expand','expand','Expand diagram'):''}</div>`}
    </div>
    <div class="touch-hint"><span>${gateCount()?'Drag a purple gate to adjust it, or tap any symbol.':current==='mlp'?'Tap a neuron or connection to experiment.':'Tap a component to see how it works.'}</span><button id="defaults">Reset values</button></div>
    <div class="slide-note" hidden><div id="caption" aria-live="polite"></div>${tool('close-slide','x','Dismiss explanation')}</div>
      ${current==='mlp'?`<div id="custom" class="inspector" hidden>
        <div class="split"><h3>Edit network</h3>${tool('close-edit','x','Close network settings')}</div>
        <div class="ranges">
          ${range('count','Hidden neurons',2,5,1,hiddenCount)}
          <label class="range-label">Hidden activation ${select('net-act','Hidden activation',['ReLU','Sigmoid','Tanh'].map(t=>[t,t]),netActivation)}</label>
          <p class="copy">These settings also change the fruit prediction below.</p>
          <button class="btn" id="restore">Restore defaults</button>
        </div></div>`:''}
  </div>`;
}
function stopPlay(){
  clearTimeout(timer);playing=false;
  $('.stage')?.classList.remove('running');
  if($('#play'))$('#play').innerHTML=icon('play')+'Play';
  $$('.flow').forEach(el=>el.style.animationPlayState='paused');
}
function showFrame(n,auto=false){
  selectedPart=null;
  $$('.edge.chosen').forEach(el=>el.classList.remove('chosen'));
  if(!auto)stopPlay();
  if(n>=0&&$('#custom')&&!$('#custom').hidden){
    $('#custom').hidden=true;$('#edit').setAttribute('aria-expanded','false');
  }
  frame=n;
  const lesson=lessons[current];
  $('.slide-note').hidden=n<0;
  if(n>=0){
    const s=lesson.steps[n];
    $('#caption').innerHTML=`<b>${n+1}. ${s[0]}</b> · ${s[1]}`;
  } else $('#caption').textContent='';
  if($('#counter'))$('#counter').textContent=n<0?lesson.steps.length+' steps':`Step ${n+1} of ${lesson.steps.length}`;
  $$('.item[data-part]').forEach(el=>el.classList.toggle('chosen',Number(el.dataset.part)===n));
  $$('[data-edge]').forEach(el=>{
    el.classList.toggle('lit',Number(el.dataset.edge)===n);
    $('.flow',el).style.animationPlayState='running';
  });
  $$('button.step').forEach(el=>el.classList.toggle('selected',Number(el.dataset.stage)===n));
}
function schedule(){
  clearTimeout(timer);
  timer=setTimeout(()=>{
    if(frame===lessons[current].steps.length-1)stopPlay();
    else {showFrame(frame+1,true);schedule()}
  },4000/speed);
}
function togglePlay(){
  if(playing){stopPlay();return}
  playing=true;
  $('.stage').classList.add('running');
  $('#play').innerHTML=icon('pause')+'Pause';
  if(frame<0 || frame===lessons[current].steps.length-1)showFrame(0,true);
  $$('.flow').forEach(el=>el.style.animationPlayState='running');
  schedule();
}
function resizeStage(){
  const expanded=$('.stage').classList.toggle('large'), label=expanded?'Exit expanded view':'Expand diagram';
  $('#expand').innerHTML=icon(expanded?'collapse':'expand');
  $('#expand').setAttribute('aria-label',label);$('#expand').title=label;
  $('#expand').focus({preventScroll:true});
}
function toggleEdit(open){
  showFrame(-1);$('#custom').hidden=!open;
  $('#edit').setAttribute('aria-expanded',open);
  $(open?'#count':'#edit').focus({preventScroll:true});
  if(open)$('#custom').scrollIntoView({block:'nearest'});
}
function bindStage(){
  $('#play').onclick=togglePlay;
  $('#step').onclick=()=>showFrame((frame+1)%lessons[current].steps.length);
  $('#close-slide').onclick=$('#reset').onclick=()=>showFrame(-1);
  $('#expand').onclick=resizeStage;
  $('#speed').onchange=e=>{
    speed=+e.target.value;$('.stage').style.setProperty('--speed',1.65/speed+'s');
    if(playing)schedule();
  };
  $('#speed').onchange({target:$('#speed')});
  $$('button.step').forEach(el=>el.onclick=()=>{
    showFrame(+el.dataset.stage);
    if($('.canvas').getBoundingClientRect().top<0)$('.stage').scrollIntoView({block:'start'});
  });
  if(current==='mlp'){
    $('#edit').onclick=()=>toggleEdit($('#custom').hidden);
    $('#close-edit').onclick=()=>toggleEdit(false);
    const update=()=>{
      hiddenCount=+$('#count').value;netActivation=$('#net-act').value;
      $('#count-val').value=hiddenCount;
      $('#drawing').innerHTML=diagram('mlp',hiddenCount);showFrame(-1);wireData();
      $('#ranges').dispatchEvent(new Event('input'));
    };
    $('#count').oninput=$('#net-act').onchange=update;
    $('#restore').onclick=()=>{resetWeights();$('#count').value=4;$('#net-act').value='ReLU';update()};
  }
  showFrame(-1);
}

// Small numerical examples use fixed, illustrative weights.
function range(id,title,min,max,step,value){
  return `<label class="range-label"><span class="split">${title}<output id="${id}-val" for="${id}">${value}</output></span><input type="range" id="${id}" min="${min}" max="${max}" value="${value}" step="${step}"></label>`;
}
const sigmoid=x=>1/(1+Math.exp(-x));
const functions={
  ReLU:[x=>Math.max(0,x),'Negative values become 0. Positive values stay the same.'],
  Sigmoid:[sigmoid,'Squeezes a number between 0 and 1. A gate can use this to decide how much to let through.'],
  Tanh:[Math.tanh,'Squeezes a number between −1 and 1. Negative inputs can still give a negative signal.'],
  'Leaky ReLU':[x=>Math.max(x,x*.1),'Keeps a small part of negative inputs. Here a negative input passes through at one tenth of its size.'],
  GELU:[x=>.5*x*(1+Math.tanh(Math.sqrt(2/Math.PI)*(x+.044715*x**3))),'Smoothly scales each input. Small negative values can pass through. This graph uses the tanh approximation.'],
  Swish:[x=>x*sigmoid(x),'Multiplies the input by its sigmoid value. Large positive inputs pass almost unchanged.']
};
function fmt(x,n=2){return Number(x.toFixed(n)).toString().replace('-','−')}
function fruitModel(x){
  const pre=weights.slice(0,5).map((row,i)=>row.reduce((sum,w,j)=>sum+w*x[j],hiddenBias[i]));
  const h=pre.slice(0,hiddenCount).map(functions[netActivation][0]);
  const [appleScore,orangeScore]=weights.slice(5).map((row,i)=>h.reduce((sum,v,j)=>sum+row[j]*v,fruitOffsets[i]));
  return {pre,h,apple:Math.round(100*sigmoid(appleScore-orangeScore))};
}
const experiments={
  neuron:[['Sunshine',0,1,.1,.8],['Rain',0,1,.1,.4],['Sunshine weight',-2,2,.1,1.5],['Rain weight',-2,2,.1,-1]],
  fnn:[['Floor area (m²)',20,180,1,75],['Age (years)',0,50,1,12],['Rooms',1,6,1,3]],
  mlp:[['Red colour',0,1,.01,.75],['Rough skin',0,1,.01,.2],['Relative weight',0,1,.01,.6]],
  rnn:[['First signal',-1,1,.1,.8],['Second signal',-1,1,.1,-.3],['Third signal',-1,1,.1,.1],['Past memory weight',0,1,.1,.7]],
  lstm:[['Forget gate',0,1,.01,.85],['Input gate',0,1,.01,.4],['Output gate',0,1,.01,.8],['Current input',-1,1,.05,-.55],['Previous hidden state',-1,1,.05,.4],['Previous cell state',-2,2,.05,.8]],
  gru:[['Reset gate',0,1,.01,.3],['Update gate',0,1,.01,.6],['Current input',-1,1,.05,-.55],['Previous hidden state',-1,1,.05,.8]],
  backprop:[['Learning rate',.01,.3,.01,.1]],
  bptt:[['Number of steps',1,30,1,10],['Shared weight',.3,1.7,.05,.8]]
};
function dataValues(){return $$('#ranges input').map(el=>+el.value)}
const bar=(label,n,colour='active')=>`<div class="split"><span>${label}</span><span>${n}%</span></div><div class="track"><i style="background:var(--${colour});width:${n}%"></i></div>`;
function experiment(){
  const ranges=$('#ranges'),result=$('#result');
  const id=current;

  ranges.innerHTML=`<h3>${lessons[id].try}</h3>`+experiments[id].map((r,i)=>range('r'+i,...r)).join('');
  function update(event){
    if(event?.target?.type==='range'){
      const index=Number(event.target.id.slice(1));
      if(index<gateCount())gateOverrides.add(index);
    }
    computeGates();
    const weight=exampleWeight,round=updateCount;
    const values=dataValues();
    values.forEach((n,i)=>$('#r'+i+'-val').value=fmt(n));
    const [a,b,c,d]=values;
    if(id==='mlp'){
      const model=fruitModel(values);
      result.innerHTML=bar('Apple',model.apple)+bar('Orange',100-model.apple,'orange')+
      `<p>${hiddenCount} hidden neurons with ${netActivation}. Their outputs are ${model.h.map(v=>fmt(v)).join(', ')}.</p><p>This example uses made-up weights to show how the signals change.</p>`;
    }
    if(id==='neuron'){
      const total=a*c+b*d-.25;
      result.innerHTML=`<strong>Output = ${fmt(Math.max(total,0))}</strong><p>Sunshine contributes ${fmt(a*c)} and rain contributes ${fmt(b*d)}. A bias of −0.25 brings the total to ${fmt(total)}. ReLU keeps the larger of this total and 0.</p>`;
    }
    if(id==='fnn'){
      const price=15+.5*a-.3*b+2*c;
      result.innerHTML=`<strong>₹${fmt(price)} lakh</strong><p>This made-up example starts at 15 lakh, adds half a lakh for each square metre and 2 lakh per room, then subtracts 0.3 lakh for each year of age.</p>`;
    }
    if(id==='rnn'){
      let state=0;
      const states=values.slice(0,3).map(x=>{state=Math.tanh(x+state*d);return fmt(state,3)});
      result.innerHTML=`<strong>Memory at each step</strong><p>${states.map((v,i)=>'Step '+(i+1)+' = '+v).join('<br>')}</p><p>Start at 0. Add the new signal to the weighted memory, then apply tanh. Set the memory weight to 0 to remove the influence of the past.</p>`;
    }
    if(id==='lstm'||id==='gru'){
      const p=componentData();
      result.innerHTML=(id==='lstm'?
        `<strong>Cell state = ${fixed(p.cell.v)}</strong><p>Memory kept ${fixed(p.keep.v)}<br>New contribution ${fixed(p.write.v)}</p><p><b>Hidden state = ${fixed(p.new.v)}</b><br>Tanh compresses the cell state to ${fixed(p.squash.v)}. The output gate passes on ${Math.round(c*100)}% of that value.</p>`:
        `<strong>Hidden state = ${fixed(p.new.v)}</strong><p>The reset gate passes ${fixed(p.filter.v)} of the previous state into the candidate calculation. The candidate is ${fixed(p.candidate.v)}.</p><p>Mix ${Math.round(b*100)}% of the old state with ${Math.round((1-b)*100)}% of the candidate.</p>`)+
        `<p>This example uses one number per state and illustrative weights. ${gateOverrides.size?'Manually adjusted gates stay fixed until you reset the values.':'The gates use sigmoid functions of the input and previous hidden state. Each gate is rounded to two decimals.'}</p>`;
    }
    if(id==='bptt'){
      const v=b**a,readout=v<.001||v>=10000?v.toExponential(2):fmt(v,4);
      result.innerHTML=`<strong>Gradient = ${readout}</strong><p>Start with 1 and multiply by ${fmt(b)} for ${a} step${a===1?'':'s'}. ${b===1?'It stays the same.':b<1?'The signal shrinks as it travels backwards.':'The signal grows as it travels backwards.'}</p><p>This separate example uses a linear recurrence. The three steps in the diagram also include the changing slope of tanh.</p>`;
    }
    if(id==='backprop'){
      const loss=(weight*2-4)**2;
      const active=document.activeElement?.id;
      result.innerHTML=`<strong>Loss ${loss<.00001?'&lt; 0.00001':'= '+fmt(loss,5)}</strong><p>Update ${round} · Weight ${fmt(weight,4)}<br>Prediction ${fmt(weight*2,4)} · Target 4<br>Gradient ${fmt(4*(weight*2-4),4)}</p><div class="row"><button id="train" class="primary" ${round>=25||loss<.00001?'disabled':''}>Train one step</button><button class="btn" id="restart">Reset</button></div><p>${a>.25?'This learning rate is too high. The loss will increase after each step.':a===.25?'At this rate, the prediction bounces between two values.':loss<.00001?'The prediction has reached the target to within a few thousandths.':round>=25?'You reached 25 updates. Reset to try another learning rate.':'Each update subtracts the gradient times the learning rate from the weight.'}</p>`;
      $('#train').onclick=()=>{exampleWeight-=a*4*(weight*2-4);updateCount++;update()};
      $('#restart').onclick=()=>{exampleWeight=1;updateCount=0;update()};
      if(['restart','train'].includes(active))$('#'+active).focus({preventScroll:true});
    }
    syncNumbers();
  }
  ranges.oninput=update;update();
}
function activationView(){
  return `<div class="panel act-panel">
    <div class="switches" aria-label="Choose an activation">${[...Object.keys(functions),'Softmax'].map((s,i)=>`<button data-function="${s}" aria-pressed="${i===0}">${s}</button>`).join('')}</div>
    <div class="act-body"><div class="dots" id="chart"></div><div id="act-tools"></div></div>
  </div>`;
}
function bindActivation(){
  let x=1.5,scores=[1,2,0],fn='ReLU';
  const chart=$('#chart'), tools=$('#act-tools');
  function draw(){
    if(fn==='Softmax'){
      const total=scores.reduce((s,n)=>s+Math.exp(n),0);
      chart.innerHTML='<div class="softmax">'+scores.map((s,i)=>bar(['Apple','Orange','Pear'][i],fmt(100*Math.exp(s)/total,1),colors[i])).join('')+'<p class="copy">Shares add up to 100% before rounding.</p></div>';
      scores.forEach((v,i)=>$('#score'+i+'-val').value=fmt(v));
      return;
    }
    const [calculate]=functions[fn],y=calculate(x);
    const narrow=fn==='Tanh'||fn==='Sigmoid';
    const X=v=>280+v*60,Y=v=>narrow?160-v*108:244-v*49;
    const ticks=[-4,-3,-2,-1,1,2,3,4], yTicks=narrow?[-1,1]:[-1,1,2,3,4];
    const curve=Array.from({length:241},(_,i)=>{const z=(i-120)/30;return (i?'L':'M')+X(z)+' '+Y(calculate(z))}).join(' ');
    chart.innerHTML=`<svg class="plot" role="img" viewBox="0 0 560 332" aria-label="${fn} curve at x equals ${fmt(x)}, output ${fmt(y,3)}">
      <path d="M20 ${Y(0)}H540 M280 25V308" stroke="var(--wire)" stroke-width="1.5"/>
      <g class="ticks">${ticks.map(v=>`<text x="${X(v)}" y="${Y(0)+(v<0 && ['Leaky ReLU','Swish','GELU'].includes(fn)?-15:24)}">${v}</text>`).join('')}
      ${yTicks.map(v=>`<text x="259" y="${Y(v)+5}">${v}</text>`).join('')}</g>
      <path d="${curve}" fill="none" stroke="var(--blue)" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M280 ${Y(y)} H${X(x)}V${Y(0)}" fill="none" stroke="var(--purple)" stroke-dasharray="5 5" stroke-width="2"/>
      <circle cx="${X(x)}" cy="${Y(y)}" r="8" fill="var(--purple)" stroke="var(--paper)" stroke-width="3"/>
      ${hand(355,29,'Output','purple',25)}${hand(492,Y(0)-17,'Input','blue',25)}
    </svg>`;
    $('#graph-x-val').value=fmt(x);
    $('#graph-y').textContent=fmt(y,3);
  }
  function controls(){
    const soft=fn==='Softmax';
    const steps=soft?[
      ['Start with scores','Give each possible answer a score. The scores may be positive, negative or zero.'],
      ['Make them positive','Softmax raises the same positive number, e, to the power of each score. Higher scores get larger values.'],
      ['Share the total','Divide each value by the sum of all the values. The shares add up to 100%.']
    ]:lessons.activation.steps;
    $$('.steps .step').forEach((el,i)=>el.lastElementChild.innerHTML=`<b>${steps[i][0]}</b>${steps[i][1]}`);
    tools.innerHTML=`<h2>${fn}</h2><p class="copy">${soft?'Turns several scores into shares of a whole. Increase one score to see how all three shares change.':functions[fn][1]}</p>`+
      (soft?scores.map((v,i)=>range('score'+i,['Apple','Orange','Pear'][i]+' score',-3,3,.1,v)).join(''):
        range('graph-x','Input',-4,4,.05,x)+'<div class="split act-output">Output <output id="graph-y"></output></div>');
    tools.oninput=()=>{if(soft)scores=$$('input',tools).map(input=>+input.value);else x=+$('#graph-x').value;draw()};
    draw();
  }
  $$('[data-function]').forEach(button=>button.onclick=()=>{
    fn=button.dataset.function;
    $$('[data-function]').forEach(b=>b.setAttribute('aria-pressed',b===button));controls();
  });
  let dragging=false;
  function position(e){
    const plot=$('.plot');if(!plot)return;
    const box=plot.getBoundingClientRect();
    x=Math.max(-4,Math.min(4,Math.round(((e.clientX-box.left)/box.width*560-280)/3)/20));
    $('#graph-x').value=x;draw();
  }
  chart.onpointerdown=e=>{if(fn==='Softmax')return;dragging=true;chart.setPointerCapture(e.pointerId);position(e)};
  chart.onpointermove=e=>{if(dragging)position(e)};
  chart.onlostpointercapture=()=>dragging=false;
  controls();
}


const comparisons={
  fnn:['Information moves forward through a network with no loops.','No memory carried between examples.','One or more layers of weights. A simple FNN can connect inputs straight to outputs.','A basic price estimate from house features.'],
  mlp:['A fully connected feedforward network with one or more hidden layers.','No memory carried between examples.','Hidden neurons with nonlinear activations combine features into patterns.','Classifying a fruit from its colour, skin and weight.'],
  rnn:['A recurrent unit reads one item at a time, using its previous summary.','One hidden state. Early information can fade over long sequences.','A basic RNN has no gates. It uses the same weights at every time step.','Predicting the next word in a short phrase.'],
  lstm:['A recurrent unit controls which memories to keep, add and show.','A hidden state and a separate cell state for longer-term information.','Three gates. The forget, input and output gates control the flow of information.','Remembering the subject of a long sentence.'],
  gru:['A recurrent unit mixes the previous summary with a candidate.','A single hidden state that can retain information over many steps.','Two gates. Reset and update gates usually require fewer parameters than an LSTM of the same width.','Tracking sentiment as a review changes tone.']
};
function renderCompare(){
  const opts=Object.keys(comparisons).map(x=>[x,x.toUpperCase()]);
  main.innerHTML=`<h1>Compare networks</h1><p class="intro">Choose two architectures to see how they process information and what they remember.</p>
    <div class="panel compare-panel">
    <div class="compare-head compare-row">
    ${['left','right'].map((k,i)=>`<div>${select(k,'Network '+(i+1),opts,i?'gru':'lstm')}<h3 id="${k}-name"></h3></div>`).join('')}</div>
    <div id="differences"></div></div>
    <div class="panel example"><h2>How are these networks related?</h2><p>An MLP is a type of FNN. Both process a single example without carrying a memory to the next one. LSTMs and GRUs belong to the RNN family. Here, RNN refers to the basic version without gates.</p></div>`;
  const left=$('#left'),right=$('#right');
  function compare(){
    const a=left.value,b=right.value;
    $('#left-name').textContent=lessons[a].title;$('#right-name').textContent=lessons[b].title;
    $('#differences').innerHTML=['How it works','Memory','Inside the network','Example'].map((t,i)=>`<section><h3>${t}</h3><div class="compare-row"><div>${comparisons[a][i]}</div><div>${comparisons[b][i]}</div></div></section>`).join('')+
      `<div class="compare-row links">${[a,b].map(k=>`<div><a class="btn" href="#${k}">Explore ${k.toUpperCase()}</a></div>`).join('')}</div>`;
  }
  let before=[left.value,right.value];
  [left,right].forEach((el,i)=>el.onchange=()=>{
    if(left.value===right.value)[right,left][i].value=before[i];
    before=[left.value,right.value];compare();
  });
  compare();
}
function question(el,key,onAnswer,selected){
  const [title,options,answer,why]=lessons[key].q;
  el.innerHTML=`<h2>${title}</h2><div class="answers">${options.map((o,i)=>`<button class="answer" data-answer="${i}"><span>${'ABC'[i]}</span>${o}</button>`).join('')}</div><p class="feedback" role="status" hidden></p>`;
  const buttons=$$('.answer',el);
  const show=i=>{
    buttons.forEach((button,j)=>{
      button.disabled=true;
      if(j===answer)button.classList.add('right');
      else if(j===i)button.classList.add('wrong');
    });
    const fb=$('.feedback',el);
    fb.hidden=false;
    fb.innerHTML=`<b>${i===answer?'Correct!':'The answer is '+ 'ABC'[answer]+'.'}</b> ${why}`;
  };
  if(selected!==undefined)show(selected);
  buttons.forEach((b,i)=>b.onclick=()=>{show(i);onAnswer(i)});
}
function dialog(title,body){
  stopPlay();
  modal.innerHTML=`<div class="split modal-title"><h2 id="dialog-title">${title}</h2>${tool('close','x','Close dialog')}</div>${body}`;
  $('#close').onclick=()=>modal.close();
  modal.onclick=e=>{if(e.target===modal){
    const r=modal.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close();
  }};
  modal.showModal();
}
function quickCheck(key){
  dialog('Quick check','<div id="quick"></div><button class="primary" id="finished" hidden>Done</button>');
  question($('#quick'),key,()=>{$('#finished').hidden=false;$('#finished').focus()});
  $('#finished').onclick=()=>modal.close();
}
$('#glossary').onclick=()=>{
  dialog('Glossary','<input id="search" type="search" placeholder="Search terms" aria-label="Search glossary"><dl id="terms"></dl>');
  const search=$('#search');
  search.oninput=()=>{
    const q=search.value.toLowerCase().trim();
    const list=Object.entries(terms).filter(([t,d])=>(t+' '+d).toLowerCase().includes(q));
    $('#terms').innerHTML=list.length?list.map(([t,d])=>`<div><dt>${t}</dt><dd>${d}</dd></div>`).join(''):'<div>No matches. Try “gate” or “weight”.</div>';
  };
  search.oninput();search.focus();
};
function renderQuiz(){
  const n=quiz.index,total=ids.length;
  const mistakes=ids.filter((id,i)=>lessons[id].q[2]!==quiz.answers[i]);
  const finished=n===total;
  main.innerHTML=`<h1>Knowledge quiz</h1><p class="intro">Test your understanding with one question from each topic.</p><section class="quiz-panel panel">
  ${finished?`<div class="smalltitle">Your score</div><h2 class="score">${total-mistakes.length} out of ${total}</h2>
    ${mistakes.length?`<p class="copy">Review the topics you missed.</p><div class="review">${mistakes.map(key=>`<a href="#${key}">${icon(key)}${lessons[key].title}</a>`).join('')}</div>`:'<p class="copy">You got every question right.</p>'}
    <button id="retry" class="primary">Try again</button>`:
  `<div class="split"><b>Question ${n+1} of ${total}</b><span class="tag">${lessons[ids[n]].nav}</span></div>
    <div class="track"><i style="width:${100*quiz.answers.length/total}%"></i></div>
    <div id="question"></div>
    <div class="row"><button class="primary" id="continue" ${quiz.answers[n]===undefined?'hidden':''}>${n===total-1?'See results':'Next question'}</button></div>`}
  </section>`;
  if(finished)$('#retry').onclick=()=>{quiz={index:0,answers:[]};renderQuiz()};
  else{
    question($('#question'),ids[n],i=>{
      quiz.answers[n]=i;
      $('.quiz-panel .track i').style.width=100*(n+1)/total+'%';
      $('#continue').hidden=false;$('#continue').focus({preventScroll:true});
    },quiz.answers[n]);
    $('#continue').onclick=()=>{quiz.index++;renderQuiz();main.focus({preventScroll:true});window.scrollTo(0,0)};
  }
}
render();
