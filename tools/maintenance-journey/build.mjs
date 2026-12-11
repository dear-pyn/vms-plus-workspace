// สร้างหน้า User Journey บำรุงรักษาตามวาระ · Safety Inspection จาก journey.json
// ใช้: node tools/maintenance-journey/build.mjs <ไฟล์ปลายทาง.html>
import { readFileSync, writeFileSync } from "node:fs";
const dir = new URL(".", import.meta.url);
const data = readFileSync(new URL("journey.json", dir), "utf8").replace(/</g, "\\u003c");
const out = process.argv[2];
if (!out) throw new Error("ระบุไฟล์ปลายทาง");
writeFileSync(out, readFileSync(new URL("artifact.html", dir), "utf8").replace("/*DATA*/null", data.trim()));
console.log(`เขียน ${out}`);
