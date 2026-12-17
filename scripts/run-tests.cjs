"use strict";
/* Ejecuta toda la batería tests/*.cjs y resume resultados.
 * Uso: node scripts/run-tests.cjs [filtro] */
const {spawnSync}=require("node:child_process");
const fs=require("node:fs");
const path=require("node:path");
const root=path.resolve(__dirname,"..");
const filter=process.argv[2]||"";
const files=fs.readdirSync(path.join(root,"tests"))
 .filter(f=>f.endsWith(".cjs")&&f!=="html-script.cjs"&&f!=="module-source.cjs")
 .filter(f=>!filter||f.includes(filter)).sort();
let pass=0,fail=0;const failures=[];const t0=Date.now();
for(const f of files){
 const started=Date.now();
 const r=spawnSync(process.execPath,["--max-old-space-size=2048",path.join("tests",f)],{cwd:root,encoding:"utf8",timeout:600000});
 const ms=Date.now()-started;
 if(r.status===0){pass++;console.log("PASS "+f+" ("+ms+" ms)");}
 else{fail++;failures.push({f,ms,out:(r.stdout||"")+(r.stderr||"")});console.log("FAIL "+f+" ("+ms+" ms)");}
}
console.log("\n=== RESUMEN: "+pass+" OK, "+fail+" fallos, "+Math.round((Date.now()-t0)/1000)+" s ===");
for(const x of failures){
 console.log("\n--- "+x.f+" ---");
 const lines=x.out.trim().split("\n");
 console.log(lines.slice(-25).join("\n"));
}
process.exitCode=fail?1:0;
