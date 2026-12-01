/** The student dashboard, pasted into the Mission 00 prompt so that every student gets the same tested page.
 *  It opens from disk with no server, no build step, and no internet. Data live in dashboard_data.js. */
export const VIEWER = String.raw`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>My Location Intelligence Dashboard</title>
<style>
:root{--ink:#2B3350;--mut:#5A6180;--line:#E6DCC6;--paper:#FFFDF7}*{box-sizing:border-box}body{margin:0;background:#FDF8EC;color:var(--ink);font:16px/1.55 "Segoe UI",system-ui,sans-serif;overflow-wrap:anywhere}h1,h2,h3{font-family:Georgia,"Times New Roman",serif;font-weight:400;line-height:1.2;margin:0}h1{font-size:clamp(1.9rem,4vw,3rem)}h2{font-size:1.75rem}h3{font-size:1.2rem}a{color:#2C6CA8}
header{background:linear-gradient(160deg,#CBE3F5,#E3EEF0 55%,#FBE8A6);padding:34px clamp(18px,4vw,48px)}header p{margin:8px 0 18px;max-width:70ch;font-size:1.08rem}.facts{display:flex;flex-wrap:wrap;gap:10px}.facts>div{background:rgba(255,253,247,.82);border-radius:16px;padding:10px 16px;min-width:150px;max-width:400px}.facts b{display:block;font-size:.84rem;color:var(--mut)}.bar{height:10px;border-radius:9px;background:#fff;overflow:hidden;margin-top:7px;width:180px}.bar i{display:block;height:100%;background:#2A9D7C}
.wrap{display:grid;grid-template-columns:280px minmax(0,1fr);gap:30px;padding:26px clamp(18px,4vw,48px)}nav h3{font-size:.95rem;margin:18px 0 6px;color:var(--mut)}nav button{display:flex;gap:10px;align-items:center;width:100%;text-align:left;font:inherit;font-size:.94rem;line-height:1.25;color:inherit;background:none;border:0;border-radius:12px;padding:7px 9px;min-height:42px;cursor:pointer}nav button:hover{background:#F6EEDA}nav button[aria-current]{background:#DCD2F3;font-weight:600}nav i{flex:none;font-style:normal;font-size:.8rem;width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#EFE6D0}nav i.c{background:#2A9D7C;color:#fff}nav i.p{background:#FBE8A6}
.card{background:var(--paper);border-radius:22px;padding:22px 26px;margin:0 0 20px;box-shadow:0 12px 30px -18px rgba(80,62,20,.28)}.take{background:#C5E8D7;border-radius:16px;padding:14px 18px;margin:14px 0;font-size:1.08rem}.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}.grid>div{border-radius:18px;padding:16px 18px;background:#CBE3F5}.grid>div:nth-child(4n+2){background:#FBD9C3}.grid>div:nth-child(4n+3){background:#C5E8D7}.grid>div:nth-child(4n){background:#DCD2F3}.grid b{display:block;margin-bottom:4px}
.tag{display:inline-block;font-size:.78rem;font-weight:600;border-radius:7px;padding:1px 8px;background:#EFE6D0;margin:0 4px 0 0}.tag.OBSERVED{background:#BFE3D0}.tag.REPORTED{background:#CBE3F5}.tag.PROXY{background:#FBE8A6}.tag.ASSUMPTION{background:#FBD9C3}.tag.DECISION{background:#BFE3D0}.tag.MODEL{background:#DCD2F3}.tag.SIMULATED{background:repeating-linear-gradient(45deg,#F1E7D0 0 6px,#E6D9BA 6px 12px)}.mut{color:var(--mut);font-size:.92rem}iframe{width:100%;height:640px;border:1px solid var(--line);border-radius:16px;background:#FDF8EC}img{max-width:100%;border-radius:14px}ul{padding-left:1.2em}li{margin-bottom:6px}
.vt{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}.vt button,.sw{font:inherit;font-size:.93rem;color:inherit;background:#F6EEDA;border:1.5px solid transparent;border-radius:12px;padding:8px 13px;min-height:40px;cursor:pointer}.vt button[aria-pressed=true]{background:#DCD2F3;border-color:#A99AD8}.tw{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.92rem}th,td{text-align:left;vertical-align:top;padding:9px 11px;border-bottom:1px solid var(--line)}.warn{background:#FBE8A6;border-radius:16px;padding:14px 18px}:focus-visible{outline:3px solid #8B6BD0;outline-offset:2px}
@media(max-width:820px){.wrap{grid-template-columns:minmax(0,1fr)}nav{order:2;columns:2;column-gap:12px}nav h3{break-after:avoid}iframe{height:480px}}@media(max-width:480px){nav{columns:1}.card{padding:18px 16px}}
</style></head><body><div id="app"></div><script src="dashboard_data.js"></script><script>
(function(){
var CH=["Discover Your Market","Explore the Neighborhood","Think Like a Location Scientist","Make Your Investment Decision"];
var T=["Meet Your Location Intelligence Analyst","What Kind of Place Does Your Business Need?","Find Your Geographic Market","Where Are Your Customers?","Explore Your Market from Above","Build Your Demographic Intelligence Map","Investigate Your Competitors","Discover Underserved Markets","How Far Will Customers Travel?","Find the Hidden Sources of Customer Traffic","The Science of Retail Gravity","Go Commercial Property Hunting","Calculate the True Cost of a Location","Can Your Business Survive Here?","The Ultimate Location Ranking","Investigate the Hidden Risks","What If Everything Goes Wrong?","Choose the Home of Your Business"];
var D=window.PLACE_LAB_DATA,app=document.getElementById("app"),vi=0,png=false;
if(!D){app.innerHTML='<div class="wrap"><p class="warn">dashboard_data.js is missing or has an error. Ask Codex to repair it from dashboard_data.json.</p></div>';return}
function e(x){return String(x==null?"":typeof x==="object"?JSON.stringify(x):x).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";"})}
function id(n){return"M"+(n<10?"0":"")+n}
function ms(k){return(D.missions||[]).filter(function(m){return m.id===k})[0]||{id:k,status:"not yet completed"}}
function st(m){return/^complete/i.test(m.status||"")?"c":/^partial/i.test(m.status||"")?"p":""}
function link(u){u=String(u||"");return/^(?![a-z]+:|\/|\\)[^<>"']+$/i.test(u)&&u.indexOf("..")<0?"../"+encodeURI(u).replace(/#/g,"%23").replace(/\?/g,"%3F"):""}
function tag(l,o){l=String(l||"").replace(/\[|\]/g,"");return(l?'<span class="tag '+e(l.split(/[ ,(]/)[0])+'">'+e(l)+"</span>":"")+(o?'<span class="tag">'+e(o)+"</span>":"")}
function list(a,f){return(a||[]).length?"<ul>"+a.map(function(x){return"<li>"+f(x)+"</li>"}).join("")+"</ul>":'<p class="mut">None recorded.</p>'}
function table(a,c){return(a||[]).length?'<div class="tw"><table><thead><tr>'+c.map(function(k){return"<th>"+e(k.replace(/_/g," "))+"</th>"}).join("")+"</tr></thead><tbody>"+a.map(function(r){return"<tr>"+c.map(function(k){return"<td>"+e(r[k])+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table></div>":'<p class="mut">None recorded.</p>'}
function text(x){return typeof x==="string"?e(x):tag(x.label,x.origin)+e(x.text||x.item||"")+(x.versions?"<ul>"+x.versions.map(function(v){return"<li>"+e(v.value)+' <span class="mut">'+e(v.location)+"</span></li>"}).join("")+"</ul>":"")}
function home(){var v=D.venture||{};return'<section class="card"><h2>Venture profile</h2><p class="mut">What the Venture Workspace says. Labels show where each item came from.</p><div class="grid">'+(v.profile||[]).map(function(p){return"<div><b>"+e(p.name)+"</b>"+e(p.value)+"<p>"+tag(p.label,p.origin)+"</p></div>"}).join("")+'</div></section><section class="card"><h2>Still missing</h2>'+list(D.missing,text)+'</section><section class="card"><h2>Discrepancies to resolve</h2><p class="mut">Every version is kept. Nothing was reconciled for you.</p>'+list(D.discrepancies,text)+"</section>"}
function mission(k){var m=ms(k),n=+k.slice(1),s=st(m);if(!s)return'<section class="card"><h2>'+k+" "+e(T[n])+'</h2><p class="warn">Not yet completed. Run this mission from PLACE LAB to add your research here.</p></section>';
var V=m.visuals||[],v=V[Math.min(vi,V.length-1)],h=v?link(v.html):"",g=v?link(v.png):"";
return'<section class="card"><h2>'+k+" "+e(T[n])+'</h2><p class="mut">'+e(m.status)+(m.date?", "+e(m.date):"")+"</p>"+(m.takeaway?'<p class="take">'+e(m.takeaway)+"</p>":"")+list(m.findings,text)+((m.pages||[]).length?"<p>"+m.pages.map(function(p){return link(p.href)?'<a href="'+link(p.href)+'" target="_blank">'+e(p.title)+"</a>":""}).join(" &nbsp; ")+"</p>":"")+"</section>"+(v?'<section class="card"><div class="vt" role="group" aria-label="Visualizations">'+V.map(function(x,i){return'<button type="button" data-v="'+i+'" aria-pressed="'+(x===v)+'">'+e(x.title)+"</button>"}).join("")+"</div>"+(png||!h?'<img src="'+g+'" alt="'+e(v.alt||v.title)+'">':'<iframe src="'+h+'" title="'+e(v.title)+'"></iframe>')+"<p>"+tag(v.label,v.origin)+e(v.caption)+"</p><p>"+(h?'<a href="'+h+'" target="_blank">Open full size</a> &nbsp; ':"")+(h&&g?'<button type="button" class="sw">'+(png?"Show interactive":"Show static image")+"</button>":"")+"</p></section>":"")}
function data(){return'<section class="card"><h2>Data sources</h2>'+table(D.sources,["source_id","mission","name","publisher","reference_period","retrieved_on","limitations"])+'</section><section class="card"><h2>Assumptions</h2>'+table(D.assumptions,["assumption_id","mission","quantity","value","unit","low","high","origin","status"])+"</section>"}
function draw(focus){var h=(location.hash||"").slice(1),v=D.venture||{},done=0,i;for(i=0;i<18;i++)if(st(ms(id(i)))==="c")done++;if(!/^(home|data|M(0\d|1[0-7]))$/.test(h))h=st(ms(D.current_mission||""))?D.current_mission:"home";
var nav='<button type="button" data-h="home"'+(h==="home"?' aria-current="page"':"")+'><i>★</i>Venture profile</button><button type="button" data-h="data"'+(h==="data"?' aria-current="page"':"")+"><i>≡</i>Sources and assumptions</button>",cut=[0,5,10,15];
for(i=0;i<18;i++){var c=cut.indexOf(i);if(c>=0)nav+="<h3>"+(c+1)+". "+CH[c]+"</h3>";var k=id(i),s=st(ms(k));nav+='<button type="button" data-h="'+k+'"'+(h===k?' aria-current="page"':"")+'><i class="'+s+'">'+(s==="c"?"✓":k.slice(1))+"</i><span>"+e(T[i])+"</span></button>"}
document.title=(v.name||"My venture")+" | Location dashboard";
app.innerHTML="<header><h1>"+e(v.name||"My venture")+"</h1><p>"+e(v.one_liner)+'</p><div class="facts"><div><b>Research progress</b>'+done+' of 18 missions complete<div class="bar"><i style="width:'+Math.round(done/18*100)+'%"></i></div></div><div><b>Current mission</b>'+e(D.current_mission||"M00")+"</div><div><b>Geographic strategy</b>"+text(D.strategy||"Not yet decided")+"</div><div><b>Geographic scope</b>"+text(D.geographic_scope||"Not yet decided")+'</div></div></header><div class="wrap"><nav aria-label="Missions">'+nav+'</nav><main tabindex="-1">'+(h==="home"?home():h==="data"?data():mission(h))+"</main></div>";
if(focus){var m=document.querySelector("main");m.focus({preventScroll:true});m.scrollIntoView({block:"nearest"})}}
app.addEventListener("click",function(ev){var b=ev.target.closest("button");if(!b)return;if(b.dataset.h){vi=0;png=false;if(location.hash==="#"+b.dataset.h)draw(true);else location.hash=b.dataset.h}else if(b.dataset.v){vi=+b.dataset.v;draw()}else if(b.className==="sw"){png=!png;draw()}});
window.addEventListener("hashchange",function(){vi=0;draw(true)});draw();
})();
</script></body></html>`

export const BUILDER = String.raw`"""Check dashboard_data.json and write dashboard_data.js. Standard library only."""
import json, pathlib, sys
H = pathlib.Path(__file__).resolve().parent; P = H.parent
D = json.loads((H / "dashboard_data.json").read_text(encoding="utf-8-sig")); bad = []
for m in D.get("missions", []):
    for v in m.get("visuals", []):
        bad += [f"{m['id']}: missing {v[k]}" for k in ("html", "png") if v.get(k) and not (P / v[k]).exists()]
    bad += [f"{m['id']}: missing {p['href']}" for p in m.get("pages", []) if not (P / p["href"]).exists()]
old = H / "dashboard_data.js"
if old.exists():
    before = json.loads(old.read_text(encoding="utf-8-sig").split("=", 1)[1].strip().rstrip(";"))
    now = {m["id"]: m for m in D["missions"]}
    for m in before.get("missions", []):
        n = now.get(m["id"], {}); have = {v["id"] for v in n.get("visuals", [])}
        bad += [f"{m['id']}: earlier visual {v['id']} was dropped" for v in m.get("visuals", []) if v["id"] not in have]
        if len(n.get("findings", [])) < len(m.get("findings", [])): bad.append(f"{m['id']}: earlier findings were dropped")
if bad: print("\n".join(bad)); sys.exit("dashboard_data.js was not changed")
tmp = H / "dashboard_data.js.tmp"; tmp.write_text("window.PLACE_LAB_DATA = " + json.dumps(D, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8"); tmp.replace(old)
print("dashboard updated:", len(D["missions"]), "missions")`
