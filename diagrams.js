'use strict';
// Small deterministic variations keep the lines close to a pen sketch.
const diagramDefs = `<defs>
  ${['wire','blue','purple','green','orange','active'].map(t=>`<marker id="tip-${t}" markerWidth="10" markerHeight="10" refX="8.5" refY="5" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path fill="var(--${t})" d="M0 1 9.6 5 0 9 2.3 5Z"/></marker>`).join('')}
</defs>`;
const wobble = n => Math.sin(270.411*n + 3.94);
function sketchRing(x,y,r,seed) {
  const points=Array.from({length:12},(_,i)=>{
    const a=i*Math.PI/6, radius=r+wobble(seed+i)*.83;
    return [x+radius*Math.cos(a), y+radius*Math.sin(a)];
  });
  const mid=(a,b)=>a.map((v,i)=>((v+b[i])/2).toFixed(2)).join(' ');
  return 'M'+mid(points[11],points[0])+points.map((p,i)=>` Q${p.map(v=>v.toFixed(2)).join(' ')} ${mid(p,points[(i+1)%12])}`).join(' ')+'Z';
}
function hand(x,y,txt,colour='ink',size=28,angle=0) {
  return `<text class="hand ${colour}" x="${x}" y="${y}" font-size="${size}" text-anchor="middle" transform="rotate(${angle} ${x} ${y})">${txt}</text>`;
}
function annotation(x,y,txt,t,angle=0,size=30) {
  const width=txt.length*size*.394+15;
  return `<g transform="translate(${x} ${y}) rotate(${angle})" class="${t}">
    <path class="wash" d="M${-width/2} -10 q${width/2} -3 ${width+4} 0 l-4 5 1 5 -5 1 2 3 q${-width/2} -2 ${-width} 1 l3 -6 -3 -4Z"/>
    ${hand(0,0,txt,t,size)}</g>`;
}
function pointer(d,t) {
  return `<path class="pointer ${t}" fill="none" d="${d}"/>`;
}
function clickable(step,label,body,extra='') {
  return `<g class="item ${extra}" role="button" tabindex="0" aria-label="${label}" data-part="${step}">${body}</g>`;
}
function circle(x,y,t,text,step,label,r=29) {
  if(r<25) return `<g transform="translate(${x} ${y}) scale(${r/29})">${circle(0,0,t,text,step,label,29)}</g>`;
  const path=sketchRing(x,y,r+1,x+y);
  const inside=typeof text==='string'?text:text[0]+'<tspan dy="6" font-size="19">'+text[1]+'</tspan>';
  let hatching='';
  for(let i=-.62;i<.74;i+=.15) {
    const angle=i+Math.PI*.74;
    const px=(x+Math.cos(angle)*(r-3)).toFixed(1),py=(y+Math.sin(angle)*(r-3)).toFixed(1);
    hatching+=`M${px} ${py}l${(5+2*Math.cos(i*3)).toFixed(1)} -7 `;
  }
  return clickable(step,label,`
    <circle class="halo" cx="${x}" cy="${y}" r="${r+7}"/>
    <path class="paper" d="${path}"/>
    <path class="wash" d="${sketchRing(x+1,y+1.2,r+.8,y)}"/>
    <path class="shade" d="M${x-r+2} ${y-7} Q${x-18} ${y+28} ${x+r-1} ${y+5} C${x+23} ${y+31} ${x-23} ${y+41} ${x-r+2} ${y-7}"/>
    <path class="scribble" d="${hatching}"/>
    <path class="outline" d="${path}"/>
    <path class="echo" d="${sketchRing(x-1.2,y+.5,r+.6,x-y)}"/>
    ${hand(x,y+6,inside,'ink',typeof text==='string'?29:28,-4)}
  `, t+' node');
}
function edge(d,step,colour='wire',extra='') {
  return `<g data-edge="${step}" class="edge ${extra}"><path class="line" d="${d}" stroke="var(--${colour})" marker-end="url(#tip-${colour})"/><path class="flow" d="${d}"/></g>`;
}
function wire(x,y,xx,yy,step,r1=31,r2=34) {
  const dx=xx-x, dy=yy-y, dist=Math.hypot(dx,dy);
  const a=x+dx*r1/dist,b=y+dy*r1/dist,c=xx-dx*r2/dist,d=yy-dy*r2/dist;
  const j=wobble(x+y+yy);
  return edge(`M${a} ${b} Q${(a+c)/2+1.8*j} ${(b+d)/2+3*j} ${c} ${d}`,step);
}
function networkDiagram(id,count) {
  const mlp=id==='mlp', neuron=id==='neuron';
  const a=mlp?227:213,b=480,c=mlp?733:747;
  const input=neuron?[135,311]:[135,223,311], hidden=Array.from({length:count},(_,i)=>222+(i-(count-1)/2)*(count===5?63:count===4?77:91)), output=[171,275];
  let drawing='';
  if(mlp) {
    input.forEach(y=>hidden.forEach(yy=>drawing+=wire(a,y,b,yy,1)));
    hidden.forEach(y=>output.forEach(yy=>drawing+=wire(b,y,c,yy,2)));
    drawing+=hidden.map((y,i)=>circle(b,y,'purple',['h',i+1],1,'Hidden neuron '+(i+1),count===5?26:29)).join('');
    drawing+=output.map((y,i)=>circle(c,y,'green',['y',i+1],2,'Output '+(i+1))).join('');
    drawing+=annotation(b,48,'Hidden layer','purple',-1.4,31);
    const point=hidden[0]-8;
    drawing+=pointer(`M574 43 Q602 ${point-20} 524 ${point} M534 ${point-12} Q530 ${point-6} 522 ${point} Q530 ${point} 539 ${point+4}`,'purple');
  } else if(neuron){
    input.forEach((y,i)=>{
      drawing+=wire(a,y,b-66,223,1,31,37);
      drawing+=hand(307,i===0?150:293,'w'+['₁','₂','₃'][i],'ink',26);
    });
    drawing+=wire(b-66,223,b+83,223,2,36,40)+wire(b+83,223,c,223,2,36,34);
    drawing+=wire(b-66,103,b-66,223,1,15,41);
    drawing+=hand(b-66,98,'Bias','purple',29)+circle(b-66,223,'purple','Σ',1,'Weighted sum',34);
    drawing+=circle(b+83,223,'orange','ƒ',2,'ReLU activation',34);
    drawing+=hand(b-66,297,'Sum','purple',27)+hand(b+83,297,'ReLU','orange',27);
    drawing+=circle(c,223,'green','y',2,'Output');
  } else {
    input.forEach((y,i)=>{
      drawing+=wire(a,y,c,223,1);
      drawing+=clickable(1,'Connection weight '+(i+1),hand(465,[152,210,292][i],['w₁','w₂','w₃'][i],'purple',28));
    });
    drawing+=annotation(b,63,'Weights','purple',-1)+pointer('M522 74 Q552 119 520 160 M517 145 L520 160 534 153','purple');
    drawing+=circle(c,223,'green','y',2,'Prediction');
  }
  drawing+=input.map((y,i)=>circle(a,y,'blue',['x',i+1],0,'Input '+(i+1))).join('');
  drawing+=annotation(a-62,66,neuron?'Inputs':'Input layer','blue',-4,31);
  drawing+=pointer(`M${a-95} 85 Q${a-105} 134 ${a-44} 136 M${a-55} 125 Q${a-51} 131 ${a-42} 136 Q${a-51} 138 ${a-56} 144`,'blue');
  drawing+=annotation(c+54,70,neuron?'Output':'Output layer','green',3,31);
  const tip=mlp?169:221;
  drawing+=pointer(`M${c+103} 93 Q${c+126} ${tip-16} ${c+44} ${tip} M${c+55} ${tip-13} Q${c+52} ${tip-5} ${c+43} ${tip} Q${c+55} ${tip+2} ${c+59} ${tip+5}`,'green');
  return drawing;
}
const compactLayout=matchMedia('(max-width: 650px)');
function diagram(id,count){
  if(isCircuit(id))return circuit(id,compactLayout.matches);
  if(compactLayout.matches)return smallDiagram(id,count);
  const body=networkDiagram(id,count);
  return `<svg class="sketch" role="group" viewBox="0 0 960 390" aria-label="${lessons[id].title} diagram. Select any component for an explanation.">${diagramDefs}${body}</svg>`;
}

// On a phone, redraw the longer diagrams vertically to keep the text readable.
function smallDiagram(id,count){
  let body='', height=365;
  const add=piece=>{body+=piece};
  if(id==='mlp'||id==='fnn'||id==='neuron'){
    const neuron=id==='neuron',mlp=id==='mlp';
    const a=74,b=240,c=406, input=neuron?[135,287]:[135,211,287], output=[168,254];
    const hidden=Array.from({length:count},(_,i)=>211+(i-(count-1)/2)*(count===5?56:count===4?69:84));
    if(mlp){
      input.forEach(y=>hidden.forEach(z=>add(wire(a,y,b,z,1,25,27))));
      hidden.forEach(y=>output.forEach(z=>add(wire(b,y,c,z,2,25,27))));
      hidden.forEach((y,i)=>add(circle(b,y,'purple',['h',i+1],1,'Hidden neuron '+(i+1),23)));
      output.forEach((y,i)=>add(circle(c,y,'green',['y',i+1],2,'Output '+(i+1),23)));
    }else if(neuron){
      input.forEach((y,i)=>{add(wire(a,y,194,211,1,25,27));add(hand(129,i===0?141:295,['w₁','w₂'][i],'ink',24))});
      add(wire(194,211,294,211,2,25,28));add(wire(294,211,c,211,2,25,28));
      add(wire(194,105,194,211,1,12,28));add(hand(194,104,'Bias','purple',26));
      add(circle(194,211,'purple','Σ',1,'Weighted sum',23));add(circle(294,211,'orange','ƒ',2,'Activation',23));
      add(hand(194,270,'Sum','purple',26));add(hand(294,270,'ReLU','orange',25));
    }else{
      input.forEach((y,i)=>{add(wire(a,y,c,211,1,25,28));add(clickable(1,'Weight '+(i+1),hand(221,[149,199,280][i],['w₁','w₂','w₃'][i],'purple',26)))});
    }
    if(!mlp)add(circle(c,211,'green','y',2,'Prediction',23));
    add(annotation(a,55,neuron?'Inputs':'Input layer','blue',-3,25));
    if(!neuron)add(annotation(b,44,mlp?'Hidden layer':'Weights','purple',-2,25));
    add(annotation(c,55,neuron?'Output':'Output layer','green',3,25));
    add(pointer('M47 70 Q32 96 54 109 M43 108 L54 109 52 97','blue'));
    const tip=mlp?139:182;
    add(pointer(`M432 73 Q460 ${tip-24} 430 ${tip} M432 ${tip-12} L430 ${tip} 442 ${tip-2}`,'green'));
    input.forEach((y,i)=>add(circle(a,y,'blue',['x',i+1],0,'Input '+(i+1),23)));
  }
  return `<svg class="sketch small-sketch" role="group" aria-label="${lessons[id].title} diagram" viewBox="0 0 480 ${height}">${diagramDefs}${body}</svg>`;
}
