// สร้างหน้า artifact ของ Overhaul User Journey จากข้อมูลชุดเดียวกับ FigJam plugin
// ใช้: node tools/overhaul-journey-plugin/artifact.mjs <ไฟล์ปลายทาง.html>
import { readFileSync, writeFileSync } from "node:fs";
import { notifications } from "./notifications.mjs";

const dir = new URL(".", import.meta.url);
const journey = JSON.parse(readFileSync(new URL("journey.json", dir), "utf8"));
const policy = JSON.parse(readFileSync(new URL("../../packages/rules/policy.json", dir), "utf8"));
const data = JSON.stringify({ journey, notifications, ruleVersion: policy.version }).replace(/</g, "\\u003c");
const out = process.argv[2];
if (!out) throw new Error("ระบุไฟล์ปลายทาง เช่น node tools/overhaul-journey-plugin/artifact.mjs /tmp/journey.html");
writeFileSync(out, readFileSync(new URL("artifact.html", dir), "utf8").replace("/*DATA*/null", data));
console.log(`เขียน ${out}`);
