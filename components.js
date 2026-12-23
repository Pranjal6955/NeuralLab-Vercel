'use strict';
const isCircuit=id=>['rnn','lstm','gru','backprop','bptt'].includes(id);
let selectedPart=null, gateOverrides=new Set(), exampleWeight=1, updateCount=0;
let hiddenBias=[0,0,0,0,0], fruitOffsets=[0,0];
const fixed=v=>Number(v).toFixed(2).replace('-','−');
const clip=(v,min,max)=>Math.min(max,Math.max(min,v));
const gateCount=()=>current==='lstm'?3:current==='gru'?2:0;
function computeGates(){
  const values=dataValues(), n=gateCount();
  if(!n)return;
  const x=values[n],h=values[n+1];
  // Small scalar affine maps stand in for learned gate matrices.
  const sums=current==='lstm'?[1.55+.7*h+.2*x,.55*x-.25*h,1.3+.5*h+.2*x]:[x-.375*h,.7*h+.3*x];
  sums.forEach((s,i)=>{if(!gateOverrides.has(i))$('#r'+i).value=sigmoid(s).toFixed(2)});
}
function componentData(){
  const out={}, values=dataValues();
  const add=(k,v,title,info,control)=>out[k]={v,title,info,control};
  const [a,b,c,d,e,f]=values;
  if(current==='lstm'||current==='gru'){
    const lstm=current==='lstm', n=gateCount(), x=values[n],h=values[n+1];
    add('x',x,'Current input','This number represents one feature of the current item. It helps the network decide what to remember.',n);
    add('old',h,'Previous hidden state','The last step sent this summary forward. The gates look at it together with the current input.',n+1);
    const gate=(key,i,title,what)=>{
      const prefix=gateOverrides.has(i)?'You set this gate manually. ':'A sigmoid turns a weighted mix of input and previous state into a fraction. ';
      add(key,values[i],title,prefix+what,i);
    };
    if(lstm){
      const g=Math.tanh(x+.5*h),kept=a*f,written=b*g,total=kept+written;
      gate('forget',0,'Forget gate',`Keep ${Math.round(100*a)}% of the old cell state.`);
      gate('input',1,'Input gate',`Write ${Math.round(100*b)}% of the candidate into memory.`);
      gate('out',2,'Output gate',`Expose ${Math.round(100*c)}% of the squashed cell state.`);
      add('prev',f,'Previous cell state','The memory carried from the previous time step. This path can preserve information over many steps.',5);
      add('keep',kept,'Memory kept',`The forget gate scales the old cell state. ${fixed(f)} × ${fixed(a)} = ${fixed(kept)}.`,0);
      add('candidate',g,'Candidate memory',`Tanh limits the proposed update to the range from −1 to 1. Here it combines the input with half the previous hidden state.`,3);
      add('write',written,'New information',`The input gate scales the candidate. ${fixed(b)} × ${fixed(g)} ≈ ${fixed(written)}.`,1);
      add('sum',total,'Add the two contributions',`Keep ${fixed(kept)} and add ${fixed(written)} to get the new cell state. A negative candidate can lower the total.`,1);
      add('cell',total,'Updated cell state','The next time step receives this memory directly. The output gate can hide it without deleting it.',0);
      add('squash',Math.tanh(total),'Tanh activation','This curve compresses the new cell state into the range from −1 to 1 before it feeds the output.',1);
      add('show',c*Math.tanh(total),'Apply the output gate',`Multiply ${fixed(Math.tanh(total))} by ${fixed(c)}. This controls how much information leaves the cell.`,2);
      add('new',c*Math.tanh(total),'New hidden state','This value goes to the next time step and can be used for a prediction. Try closing the output gate while watching the cell state.',2);
    }else{
      const past=a*h,cand=Math.tanh(x+past);
      gate('reset',0,'Reset gate',`Use ${Math.round(100*a)}% of the past to form the candidate.`);
      gate('update',1,'Update gate',`Keep ${Math.round(100*b)}% of the previous state directly. The rest comes from the candidate.`);
      add('filter',past,'Filtered memory',`Scale the old state by the reset gate. ${fixed(h)} × ${fixed(a)} = ${fixed(past)}.`,0);
      add('candidate',cand,'Candidate memory',`Add the current input to the filtered memory, then apply tanh. That gives a proposed state of ${fixed(cand)}.`,2);
      add('inverse',1-b,'Candidate share',`The old and new shares must add up to 1. The candidate gets 1 − ${fixed(b)} = ${fixed(1-b)}.`,1);
      add('keep',b*h,'Old contribution',`Keep ${fixed(b)} of the previous state of ${fixed(h)}.`,1);
      add('write',(1-b)*cand,'New contribution',`Take ${Math.round((1-b)*100)}% of the candidate memory.`,1);
      add('sum',b*h+(1-b)*cand,'Mix the contributions',`Combine the retained memory (${fixed(b*h)}) with the new contribution (${fixed((1-b)*cand)}).`,1);
      add('new',b*h+(1-b)*cand,'New hidden state','This single summary goes to the next time step. Set the update gate to 1 to keep all of the old state.',1);
    }
  }else if(current==='rnn'||current==='bptt'){
    const training=current==='bptt',start=training ? .2 : 0;
    const states=[start], weight=training?b:d, signals=training?[.8,-.3,.1]:[a,b,c];
    add('initial',start,'Starting memory','This is the summary available before the first word arrives.',training?1:3);
    for(let i=0;i<3;i++){
      const value=signals[i], prev=states.at(-1),next=Math.tanh(value+prev*weight);
      states.push(next);
      add('x'+i,value,'Word '+(i+1),`One number stands in for “${['The','cat','sat'][i]}”. Real word representations usually contain many numbers.`,training?undefined:i);
      add('h'+i,next,'Hidden state at step '+(i+1),`Add the input ${fixed(value)} to the previous state ${fixed(prev)} times the shared weight ${fixed(weight)}. Tanh gives ${fixed(next)}.`,training?1:3);
    }
    add('final',states[3],'Last hidden state','The last summary can feed a prediction layer. “On” is an example of a next word. The numbers here illustrate memory only.',training?1:3);
    if(training){
      const diff=states[3]-1;
      let gradient=2*diff,total=0;
      for(let i=2;i>=0;i--){
        const local=gradient*(1-states[i+1]**2),contribution=local*states[i];
        total+=contribution;
        add('g'+i,contribution,'Gradient at step '+(i+1),'This is the contribution to the shared weight’s gradient from its use at this step. It includes the slope of tanh.',1);
        gradient=local*weight;
      }
      add('loss',diff**2,'Final loss','For this numeric example the target state is 1. Square the difference between the last state and 1.',1);
      add('total',total,'Shared weight gradient','Add the three contributions because all three time steps use the same weight. A training update would move the weight against this gradient.',1);
    }
  }else if(current==='backprop'){
    const w=exampleWeight,pred=2*w,diff=pred-4;
    add('x',2,'Input','This example has a single input of 2. The network multiplies it by a trainable weight.');
    add('w',w,'Weight','Training changes this number. Try a training step to watch the prediction move.',0);
    add('mul',pred,'Multiply',`Input 2 times weight ${fmt(w,4)} gives a prediction of ${fmt(pred,4)}.`,0);
    add('target',4,'Target','The desired output for this example is 4.');
    add('error',diff,'Prediction error','Subtract the target from the prediction. The sign tells you which way the prediction missed.',0);
    add('loss',diff**2,'Squared loss','Square the prediction error. The closer this value is to zero, the better the fit.',0);
    add('grad',4*diff,'Gradient of the weight','The slope of squared error is twice the error. Multiply that by the input of 2 to find the weight’s gradient.',0);
    add('next',w-a*4*diff,'Next weight','Subtract the learning rate times the gradient from the current weight. Press Train one step to make this change.',0);
  }
  return out;
}
function circuit(id,mobile){
  let art='',nodes='',width=mobile?510:960,height=mobile?690:456;
  // Wires are drawn first so each operation has a clear touch target.
  function path(d,s,color='wire',arrow=true){
    art+=arrow?edge(d,s,color,color==='orange'?'back':''):`<g data-edge="${s}" class="edge"><path class="line" d="${d}" stroke="var(--${color})"/><path class="flow" d="${d}"/></g>`;
  }
  function fork(x,y){art+=`<circle cx="${x}" cy="${y}" r="4.5" fill="var(--wire)"/>`}
  function node(key,x,y,t,s,symbol,title,dir='up',r=35,gate=false){
    const op=['×','+','−','x²','1−z','Σ'].includes(symbol);
    const dy=dir==='up'?-r-13:dir==='down'?r+30:7;
    const dx=dir==='left'?-r-12:dir==='right'?r+12:0;
    const label=title?`<text class="c-label" x="${dx}" y="${dy}" text-anchor="${dir==='left'?'end':dir==='right'?'start':'middle'}">${title}</text>`:'';
    const linewidth=symbol.length>=4?20:symbol.length===3?22:op?30:27;
    nodes+=`<g class="item component ${t} ${gate?'gate':''}" data-key="${key}" data-part="${s}" role="button" tabindex="0" aria-label="${title||symbol}" transform="translate(${x} ${y})">
      <circle class="halo" r="${r+7}"/><circle class="paper" r="${r}"/><circle class="wash" r="${r}"/>
      <path class="outline" d="${sketchRing(0,0,r+1,x+y)}"/>
      ${gate?`<circle class="meter" r="${r+2}" transform="rotate(-90)" pathLength="100" stroke-dasharray="0 100"/>`:''}
      <text y="-1" font-size="${linewidth}" class="symbol">${symbol}</text>
      <text class="value" y="${r>30?19:16}"></text>${label}</g>`;
  }
  const gate=(k,x,y,s,t,dir='down')=>node(k,x,y,'purple',s,'σ',t,dir,36,true);
  const op=(k,x,y,s,sign,t='orange')=>node(k,x,y,t,s,sign,'','up',29);
  const label=(x,y,txt,t)=>{art+=annotation(x,y,txt,t,-2,25)};
  if(id==='lstm'&&!mobile){
    path('M112 84H200',0);path('M264 84H431',1);path('M498 84H850',1);
    path('M232 252V118',0);path('M465 156V118',1);
    path('M390 252V218Q390 188 431 188',1);path('M545 252V218Q545 188 500 188',1);
    path('M631 84V148',2);fork(631,84);path('M671 188H725',2);path('M759 252V223',2);path('M793 188H850',2);
    path('M112 400H759',0,'wire',false);

    [232,390,545,759].forEach((x,i)=>{path(`M${x} 400V329`,[0,1,1,2][i]);fork(x,400)});
    path('M72 262V314Q72 339 105 339H130Q159 339 159 364V395',0);fork(159,400);
    node('prev',72,84,'blue',0,'Cₜ₋₁','Old cell');op('keep',232,84,0,'×');op('sum',465,84,1,'+','green');
    node('cell',889,84,'green',1,'Cₜ','New cell');op('write',465,188,1,'×');
    node('squash',631,188,'orange',2,'tanh','');op('show',759,188,2,'×');
    node('new',889,188,'green',2,'hₜ','New state','down');
    gate('forget',232,290,0,'Forget','left');gate('input',390,290,1,'Input','left');
    node('candidate',545,290,'orange',1,'tanh','Candidate','right');gate('out',759,290,2,'Output','right');
    node('old',72,400,'blue',0,'hₜ₋₁','Old state');node('x',72,224,'blue',0,'xₜ','Input','up');
    
  }else if(id==='lstm'){
    height=725;
    path('M239 68H380',0,'wire',false);path('M287 68V110Q287 135 260 135H221Q196 135 196 160V604',0,'wire',false);fork(287,68);
    [194,288,482,604].forEach((y,i)=>{path(`M196 ${y}H${i===2?281:275}`,[0,1,1,2][i]);fork(196,y)});
    path('M66 104V160',0);path('M316 154Q316 132 289 132H269Q251 132 251 145V154Q251 163 232 163H206Q196 146 186 163H144Q125 163 95 178',0);
    path('M66 228V352',1);path('M316 329V352',1);path('M316 446V420',1);
    path('M282 386H208Q196 367 184 386H100',1);path('M66 420V618',1);path('M66 534H102',2);fork(66,534);
    path('M176 534H186Q196 516 206 534H415Q446 534 446 566',2);path('M356 604H412',2);path('M446 638V648',2);
    node('prev',66,68,'blue',0,'Cₜ₋₁','Old cell');node('old',416,68,'blue',0,'hₜ₋₁','Old state');
    node('x',204,68,'blue',0,'xₜ','Input');
    op('keep',66,194,0,'×');gate('forget',316,194,0,'Forget','right');
    gate('input',316,288,1,'Input','right');
    op('write',316,386,1,'×');node('candidate',316,482,'orange',1,'tanh','Candidate','right',30);
    op('sum',66,386,1,'+','green');node('cell',66,658,'green',1,'Cₜ','New cell','right');
    node('squash',139,534,'orange',2,'tanh','',30);gate('out',316,604,2,'Output','down');
    op('show',446,604,2,'×');node('new',446,684,'green',2,'hₜ','New state','left',31);














  }else if(id==='gru'&&!mobile){
    path('M113 94H534',2);path('M602 94H731',2);path('M799 94H857',2);
    path('M252 94V166',0);fork(252,94);path('M252 280V234',0);path('M286 200H365',1);
    path('M75 362V384Q75 410 108 410H568',0,'wire',false);
    path('M252 410V359',0);path('M568 410V359',2);fork(252,410);
    path('M160 94V410',0,'wire',false);fork(160,94);fork(160,410);
    path('M75 284V265Q75 245 93 245H149Q160 226 171 245H241Q252 226 263 245H385Q405 245 405 239',1);
    path('M568 280V128',2);fork(568,256);
    path('M568 256H627',2);path('M695 256H744Q764 256 764 234',2);
    path('M445 200H556Q568 181 580 200H730',1);path('M764 166V128',2);
    node('old',72,94,'blue',0,'hₜ₋₁','Old state');node('x',75,323,'blue',1,'xₜ','Input','down');
    gate('reset',252,318,0,'Reset','right');gate('update',568,318,2,'Update (z)','right');
    op('filter',252,200,0,'×');node('candidate',405,200,'orange',1,'tanh','Candidate');
    op('keep',568,94,2,'×');op('inverse',661,256,2,'1−z');op('write',764,200,2,'×');
    op('sum',764,94,2,'+','green');node('new',897,94,'green',2,'hₜ','New state');
    















  }else if(id==='gru'){
    height=690;
    path('M64 111V530Q64 556 109 556H176',2);
    path('M64 150H242',0);fork(64,150);path('M138 150V461',0,'wire',false);fork(138,150);
    path('M138 250H176',0);fork(138,250);path('M138 461H176',2);
    path('M407 110V401Q407 411 397 411H221Q216 411 216 422',2);path('M407 250H256',0);fork(407,250);
    path('M407 349H316',1);fork(407,349);path('M216 211V187Q216 168 248 168',0);
    path('M276 184V310',1);path('M216 501V522',2);path('M255 461H285',2);
    path('M353 461H402Q418 461 418 477V522',2);
    path('M300 378Q313 397 350 397H397Q407 382 417 397H447Q470 397 470 422V530Q470 556 452 556',1);
    path('M385 556H351',2);path('M244 556H283',2);path('M317 590V597',2);
    node('old',64,72,'blue',0,'hₜ₋₁','Old state');node('x',407,72,'blue',1,'xₜ','Input');
    gate('reset',216,250,0,'Reset','right');op('filter',276,150,0,'×');
    node('candidate',276,349,'orange',1,'tanh','Candidate','left');
    gate('update',216,461,2,'Update','left');op('inverse',319,461,2,'1−z');
    op('keep',210,556,2,'×');op('write',418,556,2,'×');op('sum',317,556,2,'+','green');
    node('new',317,635,'green',2,'hₜ','New state','left');
















  }
  else if(id==='rnn'||id==='bptt'){
    const back=id==='bptt',hs=[245,470,695];
    if(!mobile){
      node('initial',65,197,'blue',0,'h₀','Start');
      for(let i=0;i<3;i++){
        const x=hs[i],s=back?0:i;
        path(`M${i===0?104:x-185} 197H${x-40}`,s);
        path(`M${x} 316V237`,s);
        node('x'+i,x,355,'blue',s,'x'+['₁','₂','₃'][i],['The','cat','sat'][i],'down');
        node('h'+i,x,197,'purple',s,'tanh','Step '+(i+1),'down');
        if(back){
          path(`M${x} 160V110`,2,'orange');
          node('g'+i,x,76,'orange',2,'∂w','');
          path(`M${x-39} 76H${i===0?105:x-186}`,i===0?3:2,'orange');
        }
      }
      path('M735 197H846',back?1:3);
      node(back?'loss':'final',887,197,back?'orange':'green',back?1:3,back?'L':'h₃',back?'Loss':'Final state','down');
      if(back){
        path('M887 157V95Q887 76 865 76H735',2,'orange');node('total',65,76,'green',3,'Σ','');
        
      }else{
        label(446,59,'One hidden state passed forward','purple');
        path('M882 157Q882 65 785 65',3);label(714,72,'“on”','green');
      }
    }else{
      height=655;node('initial',242,58,'blue',0,'h₀','Start','left');
      for(let i=0;i<3;i++){
        const y=191+142*i,s=back?0:i;
        node('x'+i,74,y,'blue',s,'x'+['₁','₂','₃'][i],['The','cat','sat'][i]);
        node('h'+i,242,y,'purple',s,'tanh','Step '+(i+1),'right');
        path(`M114 ${y}H202`,s);path(`M242 ${y-(i?103:94)}V${y-40}`,s);
        if(back){
          node('g'+i,437,y,'orange',2,'∂w','');
          if(i<2)path(`M437 ${y+101}V${y+40}`,2,'orange');
        }
      }
      path('M242 515V561',back?1:3);
      node(back?'loss':'final',242,600,back?'orange':'green',back?1:3,back?'L':'h₃',back?'Loss':'Final state','left');
      if(back){
        node('total',437,58,'green',3,'Σ','');path('M437 154V97',3,'orange');path('M282 600H437V516',2,'orange');
      }else label(418,606,'“on”','green');
    }
  }else{
    if(!mobile){
      node('x',90,105,'blue',0,'x','Input');node('w',90,306,'purple',0,'w','Weight','down');
      path('M130 105H255',0);path('M130 306Q289 306 289 139',0);
      op('mul',289,105,0,'×');path('M323 105H526',0);
      node('target',560,243,'blue',1,'y','Target','right');path('M560 205V139',1);
      op('error',560,105,1,'−');path('M594 105H785',1);
      node('loss',824,105,'orange',1,'x²','Loss');path('M824 145V299Q824 349 768 349H601',2,'orange');
      node('grad',560,349,'orange',2,'∂w','Gradient','down');path('M522 349H328',3,'purple');
      node('next',289,349,'green',3,'w′','New weight','down');
      label(411,78,'Prediction','green');label(794,257,'Backward','orange');
    }else{
      height=600;node('x',89,80,'blue',0,'x','Input');node('w',380,80,'purple',0,'w','Weight');
      path('M129 80H200',0);path('M340 80H268',0);op('mul',234,80,0,'×');
      path('M234 114V214',0);node('target',380,248,'blue',1,'y','Target');
      path('M340 248H268',1);op('error',234,248,1,'−');path('M200 248H128',1);
      node('loss',89,248,'orange',1,'x²','Loss');path('M89 288V414H190',2,'orange');
      node('grad',230,414,'orange',2,'∂w','Gradient');path('M271 414H384',3,'purple');
      node('next',424,414,'green',3,'w′','New weight','down');label(130,166,'Prediction','green');height=508;
    }
  }
  return `<svg class="sketch circuit" viewBox="0 0 ${width} ${height}" role="group" aria-label="${lessons[id].title} interactive components">${diagramDefs}${art}${nodes}</svg>`;
}

let weights;
function resetWeights(){
  weights=[[1.9,-1,.2],[-.4,1.6,0],[.6,0,.6],[-1.4,.2,0],[.75,0,.7],[1,0,.65,0,.55],[0,1,0,.85,0]];
  hiddenBias=[-.15,.25,-.3,.95,-.35];fruitOffsets=[0,0];
}
function wireData(){
  if(current!=='mlp')return;
  [1,2].forEach(s=>$$('[data-edge="'+s+'"]').forEach((el,k)=>{
    const j=s===1?Math.floor(k/hiddenCount):Math.floor(k/2),i=s===1?k%hiddenCount:5+k%2;
    const name=s===1?'Input '+(j+1)+' to hidden neuron '+(i+1):'Hidden neuron '+(j+1)+' to output '+(i-4);
    el.dataset.weight=i+','+j;el.dataset.part=s;
    el.setAttribute('aria-label',name);el.setAttribute('role','button');el.setAttribute('tabindex','0');
    if(!$('.hit',el)){
      const hit=$('.line',el).cloneNode(false);
      hit.classList.replace('line','hit');hit.removeAttribute('marker-end');el.append(hit);
    }
  }));
}
function syncNumbers(){
  if(!$('#drawing'))return;
  if(isCircuit(current)){
    const data=componentData();
    $$('.component').forEach(el=>{
      const info=data[el.dataset.key], v=info.v, txt=$('.value',el);
      txt.textContent=Math.abs(v)>999?Number(v).toExponential(0):fixed(v);
      txt.setAttribute('font-size',txt.textContent.length>5?12:15);
      el.setAttribute('aria-label',info.title);
      if($('.meter',el))$('.meter',el).setAttribute('stroke-dasharray',(100*v)+' 100');
    });
  }
  if(selectedPart?.isConnected)updatePart();
}
function getDetails(el){
  const layer=Number(el.dataset.part),i=$$(`.item[data-part="${layer}"]`).indexOf(el);
  if(el.dataset.key)return componentData()[el.dataset.key];
  const values=dataValues(), [a,b,c,d]=values;
  if(el.dataset.weight){
    const [k,j]=el.dataset.weight.split(',').map(Number),w=weights[k][j],m=fruitModel(values);
    const val=k<5?values[j]:m.h[j];
    return {title:el.getAttribute('aria-label'),v:w,info:`This weight multiplies the signal ${fixed(val)}. The connection contributes ${fixed(val*w)} to the receiving neuron. A weight of zero cuts off the signal.`,custom:['Connection weight',-3,3,.05,w],change:v=>weights[k][j]=v};
  }
  if(current==='mlp'){
    const m=fruitModel(values);
    if(layer===0)return {control:i,title:'Input '+(i+1),v:values[i],info:`This number represents ${experiments.mlp[i][0].toLowerCase()}. Drag the slider and watch how the apple prediction changes.`};
    if(layer===1)return {title:'Hidden neuron '+(i+1),v:m.h[i],info:`The weighted inputs and bias add up to ${fixed(m.pre[i])}. ${netActivation} turns this into ${fixed(m.h[i])}.`,custom:['Bias',-2,2,.05,hiddenBias[i]],change:v=>hiddenBias[i]=v};
    return {title:i?'Orange probability':'Apple probability',v:(i?100-m.apple:m.apple)+'%',info:'Softmax compares both scores. Raising one bias increases its share of the total.',custom:['Output bias',-3,3,.05,fruitOffsets[i]],change:v=>fruitOffsets[i]=v};
  }
  if(layer===0)return {title:'Input '+(i+1),v:values[i],info:'Change this input to see how it affects the prediction.',control:i};
  if(current==='neuron'){
    const total=a*c+b*d-.25;
    if(layer===1)return {title:'Weighted sum',v:total,info:`Add ${fixed(a*c)} from sunshine and ${fixed(b*d)} from rain, then subtract the bias amount of 0.25.`,control:2};
    return {title:i?'Neuron output':'ReLU activation',v:Math.max(0,total),info:'ReLU keeps positive values and sets negative ones to zero. Try changing the rain weight.',control:3};
  }
  if(layer===1)return {title:'Weight '+(i+1),v:[.5,-.3,2][i],info:'The connection multiplies the input by this fixed weight. Change its input to test the effect.',control:i};
  return {title:'Predicted price',v:fmt(15+.5*a-.3*b+2*c)+' lakh',info:'Add the weighted features to a base price of 15 lakh. This example uses a linear output.',control:0};
}
function updatePart(){
  const info=getDetails(selectedPart), label=$('#caption .part-value');
  if(!label)return;
  label.textContent=typeof info.v==='number'?fixed(info.v):info.v;
  $('#caption .part-info').textContent=info.info;
  let target=$('#touch-range');
  if(target){
    const value=info.custom?info.custom[4]:dataValues()[info.control];
    target.value=value;$('#touch-range-val').value=fmt(value);
  }
  if($('#outcome')){
    let result=$('#result strong')?.textContent||'';
    if(current==='mlp'){
      const p=fruitModel(dataValues()).apple;
      result=`Apple ${p}% · Orange ${100-p}%`;
    }
    if(isCircuit(current)){
      const data=componentData();
      result=current==='lstm'?`Cell ${fixed(data.cell.v)} · Hidden state ${fixed(data.new.v)}`:
        current==='gru'?'Hidden state '+fixed(data.new.v):
        current==='rnn'?'Last state '+fixed(data.final.v):
        current==='bptt'?'Total gradient '+fixed(data.total.v):'Loss '+fmt(data.loss.v,4);
    }
    $('#outcome').textContent=result;
  }
}
function choosePart(part){
  const layer=+part.dataset.part;
  showFrame(layer);selectedPart=part;
  $$('.item.chosen').forEach(el=>el.classList.remove('chosen'));part.classList.add('chosen');
  if(current==='mlp'){
    const i=$$(`.item[data-part="${layer}"]`).indexOf(part);
    $$('[data-weight]').forEach(el=>{
      const [k,j]=el.dataset.weight.split(',').map(Number);
      el.classList.toggle('lit',part.dataset.weight?el===part:layer===0?k<5&&j===i:layer===1?k===i:k===5+i);
    });
    if(part.dataset.weight){
      const [k,j]=part.dataset.weight.split(',').map(Number);
      $$(`.item[data-part="${layer-1}"]`)[j].classList.add('chosen');
      $$(`.item[data-part="${layer}"]`)[k<5?k:k-5].classList.add('chosen');
    }
  }
  const data=getDetails(part),spec=data.custom||experiments[current][data.control];
  $('#caption').innerHTML=`<div class="part-readout"><div><b>${data.title} · <span class="part-value"></span></b><div class="part-info"></div></div>
    <div>${spec?range('touch-range',...spec):''}<div id="outcome"></div>
    ${current==='backprop'?'<button class="btn" id="train-touch">Train one step</button>':''}</div></div>`;
  const slider=$('#touch-range');
  if(slider)slider.oninput=()=>{
    if(data.custom){data.change(+slider.value);$('#ranges').dispatchEvent(new Event('input'))}
    else setRange(data.control,+slider.value);
  };
  if($('#train-touch'))$('#train-touch').onclick=()=>{$('#train').click();$('#train-touch').disabled=$('#train').disabled};
  updatePart();
  if(!$('.stage.large') && !part.classList.contains('gate') && $('.slide-note').getBoundingClientRect().bottom>innerHeight){
    $('.slide-note').scrollIntoView({block:'nearest'});
  }
}
function setRange(index,value){
  const input=$('#r'+index);
  input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}));
}
function bindParts(){
  const drawing=$('#drawing');
  wireData();syncNumbers();
  let drag=null,ignore=false;
  drawing.onclick=e=>{
    const part=e.target.closest('[data-part]');
    if(part&&(!ignore||e.detail===0)){
      choosePart(part);
      if(part.classList.contains('gate')&&!$('.stage.large'))$('.slide-note').scrollIntoView({block:'nearest'});
    }
    ignore=false;
  };
  drawing.onkeydown=e=>{
    const part=e.target.closest('[data-part]');
    if(!part)return;
    if(['Enter',' '].includes(e.key)){e.preventDefault();choosePart(part)}
    if(part.classList.contains('gate')&&['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key)){
      e.preventDefault();
      if(selectedPart!==part)choosePart(part);
      const data=getDetails(part);setRange(data.control,data.v+(['ArrowUp','ArrowRight'].includes(e.key) ? .05 : -.05));
    }
  };
  drawing.onpointerdown=e=>{
    ignore=false;
    const part=e.target.closest('.gate');
    if(!part||!e.isPrimary)return;
    const info=getDetails(part);stopPlay();
    drag={part,id:e.pointerId,x:e.clientX,y:e.clientY,v:info.v,index:info.control};
    part.setPointerCapture(e.pointerId);
  };
  drawing.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const dx=e.clientX-drag.x,dy=drag.y-e.clientY;
    if(Math.hypot(dx,dy)<4&&!ignore)return;
    if(!ignore){choosePart(drag.part);ignore=true}
    setRange(drag.index,clip(drag.v+(Math.abs(dx)>Math.abs(dy)?dx:dy)/135,0,1));
  };
  drawing.onpointerup=drawing.onpointercancel=drawing.onlostpointercapture=()=>drag=null;
  $('#defaults').onclick=()=>{
    showFrame(-1);gateOverrides.clear();resetWeights();exampleWeight=1;updateCount=0;
    $$('#ranges input').forEach((input,i)=>input.value=experiments[current][i][4]);
    $('#ranges').dispatchEvent(new Event('input'));
  };
}
const references={
  general:['https://d2l.ai/chapter_multilayer-perceptrons/mlp.html','Dive into Deep Learning · Multilayer perceptrons'],
  rnn:['https://d2l.ai/chapter_recurrent-neural-networks/rnn.html','Dive into Deep Learning · Recurrent neural networks'],
  bptt:['https://d2l.ai/chapter_recurrent-neural-networks/bptt.html','Dive into Deep Learning · Backpropagation through time'],
  backprop:['https://d2l.ai/chapter_multilayer-perceptrons/backprop.html','Dive into Deep Learning · Backpropagation'],
  lstm:['https://colah.github.io/posts/2015-08-Understanding-LSTMs/','Christopher Olah · Understanding LSTM Networks'],
  gru:['https://arxiv.org/abs/1406.1078','Cho et al. · The gated recurrent unit, section 2.3']
};
function sourceLine(id){
  const [url,txt]=references[id]||references.general;
  return `<p class="source-line">Further reading · <a href="${url}" target="_blank" rel="noopener noreferrer">${txt}</a></p>`;
}

