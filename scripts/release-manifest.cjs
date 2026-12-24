"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const site=path.resolve(process.argv[2]||"_site"),commit=String(process.env.GITHUB_SHA||"local-verification");
const files=["index.html",...fs.readdirSync(path.join(site,"assets"),{withFileTypes:true}).filter(d=>d.isFile()).map(d=>"assets/"+d.name)].sort();
const manifest={commit,files:Object.fromEntries(files.map(file=>{const b=fs.readFileSync(path.join(site,file));return [file,{sha256:crypto.createHash("sha256").update(b).digest("hex"),bytes:b.length}]}))};
fs.writeFileSync(path.join(site,"build-info.json"),JSON.stringify(manifest,null,2)+"\n");
console.log("Manifest: "+commit+" "+files.length+" public site files");
