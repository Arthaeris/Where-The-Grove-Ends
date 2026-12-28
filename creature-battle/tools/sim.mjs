import fs from "fs";import { fileURLToPath } from "url";
export const HERE = fileURLToPath(new URL("../", import.meta.url));
const N="VStack,HStack,ZStack,Text,Icon,Image,Rectangle,RoundedRectangle,Circle,Ellipse,Path,Button,Spacer,Group".split(","),mk=t=>(...a)=>{const n={t,p:{},c:[]};const go=x=>{if(x==null||x===false)return;if(Array.isArray(x))return x.forEach(go);if(typeof x==="object"&&!x.t)Object.assign(n.p,x);else n.c.push(x)};a.forEach(go);return n};
export const data=JSON.parse(fs.readFileSync(HERE+"game-data-2.json","utf8"));
const SRC=fs.readFileSync(HERE+"widget-source.js","utf8"),EX="use,stats,damage,moveOf,openSave,doors,roomAt,here,foeOf,isFight,inFight,waits,pickMove,befriendOdds,backupCode,firstForm,known,canPay,canLead,learnset,newFoe,baseOf,restPrice,rollPrice,boon,again,harder,get KIND(){return KIND},get MOVES(){return MOVES}";
export const load=(store={},code=SRC,names=EX,fetchFn)=>new Function(...N,"storage","fetch",code.replace(/\nwidget ?= ?/,"\nlet widget=")+";return{widget,"+names+"}")(...N.map(mk),{get:(k,d)=>store[k]??d,set:(k,v)=>{store[k]=structuredClone(v)}},fetchFn??(async()=>({status:200,json:async()=>structuredClone(data)})));
delete data.about;export const store={},G=load(store),A=G.widget.actions;G.use(data);
export const walk=(n,f)=>{if(n?.t){f(n);n.c.forEach(x=>walk(x,f))}};
export const draw=(s,w=342)=>G.widget.render({state:{save:s,data},family:"extraLarge",width:w,height:554});
export const keys=s=>{const l=[];walk(draw(s),n=>{if(n.t==="Button"&&n.p.action!=="stay")l.push(n.p)});return l};
// a simple player, for tests only: q from 0 (careless) to 1 (careful)
export function plan(s){const r=s.run;if(!r)return s.view!=="home"?{action:"back",args:{to:"home"}}:{action:"begin"};const me=r.team[0],K=G.KIND,frac=m=>m.hp/G.stats(m,r).hp,f=frac(me),fallen=r.team.findIndex(m=>m.hp<=0),av=r.team.reduce((a,m)=>a+Math.max(0,frac(m)),0)/r.team.length;
 const sc=r.screen;
 if(sc==="over")return{action:"home"};if(sc==="path"){let b=0,t=-9;r.paths.forEach((p,i)=>{const v=Math.random();if(v>t){t=v;b=i}});return{action:"path",args:{i:b}}}if(sc==="quit")return{action:"back",args:{to:"map"}};if(sc==="win")return{action:Math.random()<.5?"onward":"onward"};
 if(sc==="full")return{action:"trade",args:{}};if(sc==="forget"){const n=G.moveOf(r.learn);const w=me.mv.map((id,i)=>[G.moveOf(id).p||30,i]).sort((a,b)=>a[0]-b[0])[0];return{action:"forget",args:{i:(n.p||30)>w[0]?w[1]:-1}}}
 if(G.inFight(r)){const foe=G.foeOf(r);if(me.hp<=0&&!r.q.length&&(foe.hp>0||sc==="team")){if(sc!=="team")return{action:"next"};const l=r.team.map((m,i)=>[m.hp>0?frac(m)*m.lv*(1+(D(m,foe))):-1,i]).sort((a,b)=>b[0]-a[0]);return{action:"swap",args:{i:l[0][1]}}}
  if(sc!=="menu")return{action:"back",args:{to:"menu"}};if(G.waits(r))return{action:"next"};
  if(f<.35&&r.bag.berry)return{action:"berry"};if(r.team.length<6&&G.here(r).k!=="legend"&&!G.here(r).q?.length&&foe.hp<G.stats(foe).hp*.45&&G.befriendOdds(r)>.4)return{action:"befriend"};
  return{action:"move",args:{i:G.pickMove(me,foe,r,true,.1)}}}
 if(sc==="offer"){const v=o=>o.t==="charm"?5+data.charms[o.id].rare:o.t==="move"?(me.mv.length<4?4:2):o.t==="seed"?3:3.5;const i=r.offer.map((o,i)=>[v(o),i]).sort((a,b)=>b[0]-a[0])[0][1];return{action:"take",args:{i}}}
 if(sc==="shop"){const x=G.here(r);if((av<.5||fallen>=0)&&r.coins>=G.restPrice(r))return{action:"rest"};const i=x.shop.findIndex(o=>!o.sold&&r.coins>=o.p+G.restPrice(r)*1.5&&(o.t==="charm"||(o.id==="wake"&&r.bag.wake<2)||(o.id==="berry"&&r.bag.berry<4)));return i>=0?{action:"buy",args:{i}}:{action:"leave"}}
 if(sc==="grove")return{action:"deal",args:{i:av<.75||fallen>=0?0:2}};if(sc==="event"){const e=data.events[G.here(r).e];const i=e.choices.findIndex((c,i)=>G.canPay(r,c)&&!(c.pay?.hp&&f<.6)&&!c.get.fight);return i>=0?{action:"deal",args:{i}}:{action:"leave"}}
 if(sc==="visit")return av>.7&&fallen<0?{action:"rematch"}:{action:"leave"};
 if(sc==="team"||sc==="member"||sc==="moves"||sc==="charms"){if(sc==="team"&&fallen>=0&&(r.bag.wake||r.bag.dawn)){if(r.look!==fallen)return{action:"pick",args:{i:fallen}};return{action:"wake",args:{i:fallen,id:r.bag.wake?"wake":"dawn"}}}return{action:"back",args:{to:sc==="team"?r.from:sc==="moves"?"member":sc==="member"?"team":"map"}}}
 if(sc==="map"){if(fallen>=0&&r.bag.wake+r.bag.dawn>0)return{action:"view",args:{to:"team"}};if(f<.5&&r.bag.berry>1)return{action:"berry"};const best=r.team.map((m,i)=>[m.hp>0?frac(m)*m.lv:-1,i]).sort((a,b)=>b[0]-a[0])[0][1];if(best&&f<.35)return{action:"swap",args:{i:best}};
  const v=x=>x.k==="shop"?(!x.d?3:((av<.55||fallen>=0)&&r.coins>=G.restPrice(r)?-5:999)):x.k==="chest"?0:x.k==="grove"?(av<.6||fallen>=0?-3:60):x.k==="event"?5:x.k==="legend"?80-(av>.6?0:-20):G.again(x)?(av>.85&&lvGap(r)>1&&(x.n??0)<2?70:997):(x.k==="elite"?30:10)+(av<.45?60:0);
  const d=G.doors(r).sort((a,b)=>v(a)-v(b))[0];return{action:"go",args:{c:d.c}}}
 throw Error("no plan for "+sc)}
const D=(m,foe)=>G.KIND[m.n]&&data.elements[G.KIND[m.n].el].strong.includes(G.KIND[foe.n].el)?1:data.elements[G.KIND[foe.n].el].strong.includes(G.KIND[m.n].el)?-.4:0;
const lvGap=r=>Math.max(3,r.realm*5-3)-r.team[0].lv;
export async function run(save,max=9000,look){delete store.save;const c={state:{save,data}};let k=0;await A.begin(c,{});for(;k<max&&c.state.save.run&&c.state.save.run.realm<(+process.env.CAP||22)&&c.state.save.run.screen!=="over";k++){const p=plan(c.state.save);if(look)look(c.state.save,p);await A[p.action](c,p.args??{})}return{s:c.state.save,r:c.state.save.run,k}}
export const fresh=(o={})=>({v:2,dex:["Whimlet"],best:0,runs:0,view:"home",run:null,up:{},bond:{},beat:{},top:0,dust:0,hard:1,lead:"Whimlet",...o});
if(process.argv[1].endsWith("sim.mjs")){
 for(const [name,o] of [["Easy",{hard:0}],["Normal",{}],["Hard",{hard:2}],["Normal, Elderbloom, camp",{dex:["Elderbloom"],lead:"Elderbloom",bond:{Mossling:70},up:{vigor:3,might:5,keep:1,root:1}}],["Normal, all camp",{dex:["Elderbloom","Solaryx","Hoolet","Quartzalcoatl"],lead:"Elderbloom",bond:{Mossling:300},up:{vigor:10,might:10,keep:2,root:2,pal:3,pouch:3,purse:3,choice:1,scholar:5,reroll:3}}]]){
  let sum=0,h={},taps=0,won=0,turns=0,fights=0,T=[];const M=+process.argv[2]||150;for(let i=0;i<M;i++){const q=await run(fresh(structuredClone(o)));if(!q.r)throw Error("no run");const R=q.r.realm;T.push(R);sum+=R;h[R]=(h[R]??0)+1;taps+=q.k;won+=q.s.won>0;fights+=q.r.wins}
  console.log(name,"avg",(sum/M).toFixed(2),"crown",Math.round(won/M*100)+"%","taps",Math.round(taps/M),"wins",Math.round(fights/M),JSON.stringify(h))}
}
