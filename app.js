'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const percent = n => (100*n).toFixed(1)+'%';
let report;

function metrics(stats) {
  $('metrics').innerHTML = Object.entries(stats).map(([title,number]) =>
    '<div><small>'+esc(title)+'</small><strong>'+esc(number)+'</strong></div>').join('');
}
function run(action) {
  $('notice').textContent = '';
  try {
    report = action();
    $('save').disabled = false;
  } catch (error) {
    report = null;
    $('save').disabled = true;
    $('notice').textContent = error.message+' The last results remain on screen.';
  }
}
$('save').onclick = () => {
  if (!report) return;
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download = document.title+'.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href),2000);
};
function pending() {
  $('notice').textContent = 'Inputs changed. Run again to refresh the results.';
  $('save').disabled = true;
}

const sample=`play player playing replay
play player playing replay
learn learner learning relearn
learn learner learning relearn
playful players play together
learners learn together
replay the game replay the game
playing and learning together`;
const palette=['#dcd2ff','#b6eae8','#ffdfba','#fccfdf','#d4e6ff'];
const visible=s=>s.replace(/ /g,'·').replace(/\n/g,'↵').replace(/\t/g,'⇥');
function inspect(r,i) {
  const word=r.tokens[i];
  const offset=Array.from(r.tokens.slice(0,i).join('')).length;
  const made=r.rules.slice(0,r.step).findIndex(p=>p.left+p.right===word);
  $('detail').innerHTML='<b>Token '+(i+1)+' · '+esc(visible(word))+'</b><br><small>Code points '+
    (offset+1)+'–'+(offset+Array.from(word).length)+' · '+(made<0?'Original character':'First learned at merge '+(made+1))+'</small>';
  for(const b of $('pieces').children) b.setAttribute('aria-pressed',String(+b.dataset.i===i));
}
function replay(r,step) {
  r.step=step;
  r.tokens=encode(r.text,r.rules,step);
  const original=Array.from(r.text).length;
  metrics({'Characters':original,'Tokens':r.tokens.length,'Reduction':percent(1-r.tokens.length/original)});
  $('step').value=step;
  $('counter').textContent=step+' of '+r.rules.length+' rules';
  $('next').disabled=step===r.rules.length;
  $('check').textContent=r.tokens.join('')===r.text?'Exact round trip':'Decoding error';
  $('pieces').innerHTML=r.tokens.map((s,i)=>'<button data-i="'+i+'" style="background:'+
    (/^\s$/.test(s)?'#eaebf1':palette[i%palette.length])+'">'+esc(visible(s))+'</button>').join('');
  const first=r.tokens.findIndex(s=>Array.from(s).length>1);
  inspect(r,Math.max(0,first));
  const x=i=>46+555*i/Math.max(1,r.rules.length);
  const y=n=>18+89*(r.counts[0]-n)/Math.max(1,r.counts[0]-r.counts[r.counts.length-1]);
  const points=r.counts.map((n,i)=>x(i)+','+y(n)).join(' ');
  $('curve').innerHTML='<svg viewBox="0 0 628 130" role="img" aria-label="Corpus token counts"><rect width="628" height="130" fill="#f5f2ff"/>'+
    '<polygon points="46,120 '+points+' '+x(r.rules.length)+',120" fill="#e4d9ff"/>'+
    '<polyline points="'+points+'" stroke="#7547bb" stroke-width="3" fill="none"/>'+
    '<path d="M'+x(step)+' 10V120" stroke="#173454" stroke-dasharray="3 4"/>'+
    '<circle cx="'+x(step)+'" cy="'+y(r.counts[step])+'" r="6" fill="#142941"/>'+
    '<text x="5" y="23" font-size="13">'+r.counts[0]+'</text><text x="5" y="112" font-size="13">'+r.counts[r.rules.length]+'</text></svg>';
  $('rules').innerHTML=r.rules.length?'<table><tr><th>Step</th><th>Pair</th><th>Hits</th><th>Saved</th></tr>'+
    r.rules.map((p,i)=>'<tr class="'+(step===i+1?'current':'')+'"><td><button data-step="'+(i+1)+'">'+(i+1)+'</button></td><td>'+
      esc(p.left)+' + '+esc(p.right)+' → <b>'+esc(p.left+p.right)+'</b></td><td>'+p.frequency+'</td><td>'+p.saved+'</td></tr>').join('')+'</table>':
    '<p>No pair reached the frequency threshold.</p>';
}
function refresh() {
  run(()=>{
    const r=train($('corpus').value,+$('limit').value,+$('frequency').value);
    r.text=$('phrase').value;
    $('step').max=r.rules.length;
    replay(r,r.rules.length);
    return r;
  });
}
$('pieces').onclick=e=>{if(report&&e.target.dataset.i!==undefined) inspect(report,+e.target.dataset.i);};
$('step').oninput=()=>{if(report) replay(report,+$('step').value);};
$('next').onclick=()=>{if(report) replay(report,report.step+1);};
$('rules').onclick=e=>{if(report&&e.target.dataset.step) replay(report,+e.target.dataset.step);};
for(const id of ['corpus','phrase','limit','frequency']) $(id).oninput=pending;
$('go').onclick=refresh;
$('reset').onclick=()=>{
  $('corpus').value=sample; $('phrase').value='replaying playful games and learning';
  $('limit').value=24; $('frequency').value=2; refresh();
};
$('reset').click();
