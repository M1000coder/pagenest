
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert";
import vm from "node:vm";
const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const readme = readFileSync(new URL("../README.md", import.meta.url), "utf8");
let checks = 0; const ok = (c, m) => { assert.ok(c, m); checks++; };
// assets: exist, valid PNG, expected dimensions
function pngSize(rel) {
  const b = readFileSync(new URL(rel, import.meta.url));
  assert.deepEqual([...b.subarray(0, 8)], [137,80,78,71,13,10,26,10], rel + " not PNG");
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}
for (const f of ["../README.md","../LICENSE","../docs/PARITY_AND_LIMITS.md","../manifest.webmanifest","../sw.js","../assets/logo.svg","../assets/logo.png","../assets/hero.png","../assets/hero-art.png","../assets/social-preview.png"])
  ok(existsSync(new URL(f, import.meta.url)), "missing " + f);
assert.deepEqual(pngSize("../assets/hero.png","../assets/hero-art.png"), [1600,900]); checks++;
assert.deepEqual(pngSize("../assets/social-preview.png"), [1280,640]); checks++;
assert.deepEqual(pngSize("../assets/logo.png"), [512,512]); checks++;
ok(readme.includes("assets/hero.png"), "README must show hero image");
ok(html.includes("assets/hero-art.png") && html.includes("assets/social-preview.png"), "app must reference hero art + social preview");
ok(/Content-Security-Policy/.test(html) && html.includes("connect-src 'none'"), "strict CSP required");
ok(!/https?:\/\/(?!www\.w3\.org)/.test(html.replace(/https?:\/\/[^\s"']*example[^\s"']*/g,"")), "no external network references");
// personal-data / credential scan of shipped text files
const shipped = html + readme + readFileSync(new URL("../docs/PARITY_AND_LIMITS.md", import.meta.url), "utf8");
for (const pat of [new RegExp('os'+'car','i'), new RegExp('M1000'+'coder','i'), new RegExp('api[_-]?'+'key\\s*[:=]','i'), new RegExp('pass'+'w','i'), new RegExp('BEGIN [A-Z ]*'+'PRIVATE'), new RegExp('gh'+'p_[A-Za-z0-9]'), /sk-[A-Za-z0-9]{16}/])
  ok(!pat.test(shipped), "scan hit: " + pat);
// load the real app script in a DOM stub and exercise its logic
function loadApp(expose) {
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const els = new Map(), store = new Map();
  const makeEl = () => ({ value:"", innerHTML:"", textContent:"", checked:false, style:{}, dataset:{}, open:false,
    classList:{add(){},remove(){},toggle(){},contains:()=>false}, addEventListener(){},
    querySelectorAll:()=>[], querySelector:()=>null, closest:()=>null, focus(){}, select(){},
    close(){}, showModal(){}, click(){}, setSelectionRange(){}, setRangeText(){}, scrollIntoView(){} });
  const ctx = { console, performance, URL, Blob, setTimeout, clearTimeout,
    confirm:()=>true, alert:()=>{}, prompt:()=>"x",
    navigator:{ clipboard:{ writeText:async()=>{} } },
    localStorage:{ getItem:k=>store.get(k)??null, setItem:(k,v)=>store.set(k,String(v)), removeItem:k=>store.delete(k) },
    document:{ querySelector:s=>{ if(!els.has(s)) els.set(s,makeEl()); return els.get(s); },
      querySelectorAll:()=>[], addEventListener(){}, activeElement:{tagName:"BODY"}, createElement:()=>makeEl() } };
  ctx.window = ctx; ctx.globalThis = ctx; vm.createContext(ctx);
  vm.runInContext(script + "\n;globalThis.__api={" + expose + "};", ctx);
  return ctx.__api;
}

const api = loadApp("normalizeState,csvCell,parseMarkdown,richText,formulaValue,backlinks,evalFormula,formulaCell,parseCSV,csvToDatabase,linkGraph,clonePage,isDescendant,state:()=>state");
ok(api.state().pages.length >= 4, "seed pages load");
const md = api.parseMarkdown("# Hi\n- [x] done\n- [ ] todo\n## Sub\n```\ncode();\n```");
ok(md.title === "Hi" && md.blocks[0].done === true && md.blocks.at(-1).type === "code", "Markdown import parses");
const rich = api.richText("<script>alert(1)</script> **bold** [[Home]] [x](javascript:alert(1))");
ok(!rich.includes("<script>") && rich.includes("<strong>bold</strong>"), "rich text escapes then formats");
ok(!rich.includes('href="javascript:'), "javascript: links refused");
ok(rich.includes("wikilink"), "wikilinks become buttons");
const home = api.state().pages.find(p => p.title === "Home");
const launch = api.state().pages.find(p => p.title === "Product launch plan");
ok(api.backlinks(launch).some(p => p.id === home.id), "backlinks computed");
ok(api.formulaValue({Status:"In progress",Due:"2020-01-01",Priority:"High"},"health").includes("At risk"), "formula health");
ok(api.csvCell("@SUM(A1)").startsWith("\"'@"), "CSV formula injection neutralised");
const cyc = api.normalizeState({ pages:[
  {id:"a",title:"A",parentId:"b",blocks:[{id:"b1",type:"evil",text:"x"}]},
  {id:"b",title:"B",parentId:"a",blocks:[]}] });
ok(cyc.pages.every(p => p.parentId === "" || p.parentId !== p.id), "parent cycles broken");
ok(cyc.pages[0].blocks[0].type === "text", "block types whitelisted");
for (const s of ["Linked mentions","Snapshot version","Trash","Gallery","Calendar","formulaValue","Import Markdown","btnPreview","parentSel"])
  ok(html.includes(s), "missing feature marker: " + s);

// --- v2 formula engine / graph / csv ---
ok(api.evalFormula("1 + 2 * 3", {}) === 7, "formula precedence");
ok(api.evalFormula("(1 + 2) * 3 ^ 2", {}) === 27, "formula parens + power");
ok(api.evalFormula('IF({Status}="Done",100,IF({Priority}="High",60,30))', {Status:"In progress",Priority:"High"}) === 60, "formula IF + property refs");
ok(api.evalFormula('CONCAT(UPPER({Name}),"!")', {Name:"nest"}) === "NEST!", "formula string functions");
ok(api.evalFormula("ROUND({Price} * 1.2, 2)", {Price:"10"}) === 12, "formula numeric coercion");
ok(api.evalFormula('DAYS_UNTIL("2999-01-01") > 0', {}) === true, "formula DAYS_UNTIL");
ok(api.evalFormula("{A} & \"-\" & {B}", {A:"x",B:"y"}) === "x-y", "formula concat operator");
assert.throws(() => api.evalFormula("1/0", {}), /zero/); checks++;
assert.throws(() => api.evalFormula("EVIL({A})", {A:1}), /unknown function/); checks++;
assert.throws(() => api.evalFormula("{Nope} + 1", {}), /unknown property/); checks++;
ok(api.formulaCell({Status:"Done",Priority:"Low",Due:""}, {name:"U",expr:'IF({Status}="Done","done","open")'}) === "done", "formula cell renders");
ok(api.formulaCell({}, {name:"U",expr:"1/0"}).startsWith("⚠"), "formula errors shown, not thrown");
const db = api.csvToDatabase("Name,Score,Due\nAlpha,10,2026-01-01\nBeta,20,2026-02-01");
ok(db.columns.length === 3 && db.colTypes.Score === "number" && db.colTypes.Due === "date" && db.rows.length === 2, "CSV database import infers types");
const edges = api.linkGraph();
ok(edges.length >= 2, "link graph finds wikilinks");
const orig = api.state().pages[0];
const copy = api.clonePage(orig);
ok(copy.id !== orig.id && copy.blocks.every((b,i) => b.id !== orig.blocks[i].id), "duplicate page gets fresh block ids (regression)");
const child = {...orig, id:"child1", parentId:orig.id};
api.state().pages.push(child);
ok(api.isDescendant("child1", orig.id) === true, "descendant detection for parent guard");
api.state().pages.pop();
const dbPage = api.state().pages.find(p => p.database);
ok((dbPage.database.formulas || []).length >= 1, "seed database ships a user formula");
for (const s of ["evalFormula","btnFormula","btnImportCsvDb","btnHtml","btnFindReplace","Link graph","dbGroup","btnNav","manifest.webmanifest"])
  ok(html.includes(s), "missing v2 marker: " + s);
const manifest = JSON.parse(readFileSync(new URL("../manifest.webmanifest", import.meta.url), "utf8"));
ok(manifest.display === "standalone", "PWA manifest valid");
console.log("PageNest: " + checks + " checks passed (" + html.length + " bytes)");
