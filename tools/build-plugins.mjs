import { writeFileSync } from "node:fs";
import { pluginCode } from "./lib/plugin-build.mjs";
for(const name of ["figma-plugin","figjam-plugin","prototype-figma-plugin"]) writeFileSync(`tools/${name}/code.js`,pluginCode(name));
console.log("Built all plugins from shared rules and component mapping");
