import { readFileSync, writeFileSync } from "node:fs";
import { notifications } from "./overhaul-journey-plugin/notifications.mjs";
import { pluginCode } from "./lib/plugin-build.mjs";
for(const name of ["figma-plugin","figjam-plugin","prototype-figma-plugin"]) writeFileSync(`tools/${name}/code.js`,pluginCode(name));
const journeyPath = "tools/overhaul-journey-plugin";
const journey = JSON.parse(readFileSync(`${journeyPath}/journey.json`, "utf8"));
const policy = JSON.parse(readFileSync("packages/rules/policy.json", "utf8"));
writeFileSync(`${journeyPath}/code.js`, [
  "// GENERATED: npm run plugins:build; edit journey.json or source.js.",
  `const RULE_VERSION = ${JSON.stringify(policy.version)};`,
  `const JOURNEY = ${JSON.stringify(journey)};`,
  `const NOTIFICATIONS = ${JSON.stringify(notifications)};`,
  readFileSync(`${journeyPath}/source.js`, "utf8"),
].join("\n"));
const smPath = "tools/story-map-plugin";
writeFileSync(`${smPath}/code.js`, [
  "// GENERATED: npm run plugins:build; edit source.js, or run docs/overhaul-quest/export_storymap.cjs to refresh data.json.",
  `const DATA = ${readFileSync(`${smPath}/data.json`, "utf8")};`,
  readFileSync(`${smPath}/source.js`, "utf8"),
].join("\n"));
console.log("Built all plugins from shared rules and component mapping");
