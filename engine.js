'use strict';
// Keep word runs separate from punctuation and whitespace. All code points survive.
function split(text) {
  return (text.match(/[\p{L}\p{N}\p{M}]+|[^\p{L}\p{N}\p{M}]/gu)||[]).map(s=>Array.from(s));
}
function replacePair(seq,left,right) {
  const out=[];
  for(let i=0;i<seq.length;i++) {
    if(seq[i]===left && seq[i+1]===right) {
      out.push(left+right);
      i++;
    } else out.push(seq[i]);
  }
  return out;
}

function train(text,limit=24,minimum=2) {
  if (!text.trim()||text.length>12000) throw Error('Supply 1–12,000 training characters.');
  if(!Number.isInteger(limit)||limit<1||limit>80||!Number.isInteger(minimum)||minimum<2||minimum>1000)
    throw Error('Use 1–80 merges and a minimum frequency of 2–1,000.');
  let groups=split(text);
  const rules=[],counts=[groups.reduce((n,g)=>n+g.length,0)];
  for(let step=0;step<limit;step++) {
    const pairs=new Map();
    for(const group of groups) for(let i=1;i<group.length;i++) {
      const left=group[i-1], right=group[i];
      const key=JSON.stringify([left,right]);
      if(!pairs.has(key)) pairs.set(key,{left,right,frequency:0});
      pairs.get(key).frequency++;
    }
    // Iteration order supplies a deterministic first-occurrence tie break.
    let winner;
    for(const pair of pairs.values()) {
      if(pair.frequency>=minimum && (!winner||pair.frequency>winner.frequency)) winner=pair;
    }
    if(!winner) break;
    groups=groups.map(g=>replacePair(g,winner.left,winner.right));
    const total=groups.reduce((n,g)=>n+g.length,0);
    rules.push({...winner,saved:counts[counts.length-1]-total});
    counts.push(total);
  }
  return {rules,counts};
}
function encode(text,rules,steps=rules.length) {
  if(text.length>1000 || !text.length) throw Error('Provide 1–1,000 test characters.');
  if(!Number.isInteger(steps)||steps<0||steps>rules.length) throw Error('Invalid replay position.');
  let groups=split(text);
  for(const {left,right} of rules.slice(0,steps)) groups=groups.map(g=>replacePair(g,left,right));
  return groups.flat();
}
if(typeof module!=='undefined') module.exports={split,replacePair,train,encode};
