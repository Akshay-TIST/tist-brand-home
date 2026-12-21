// Builds public/index.html: the prototype page with the live-data module inlined
// (the page's script is one block scope, so the module has to live inside it).
import { readFileSync, writeFileSync } from "node:fs";
const page = readFileSync("src/app.html", "utf8");
const live = readFileSync("src/live.js", "utf8");
if (!page.includes("/*@@LIVE@@*/")) throw new Error("Live marker missing in src/app.html");
writeFileSync("public/index.html", page.replace("/*@@LIVE@@*/", () => live));
console.log("Built public/index.html");
