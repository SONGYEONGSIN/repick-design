import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import fs from "fs";

const css = `@import "tailwindcss";`;
const result = await postcss([tailwindcss({ base: process.cwd() })]).process(css, { from: process.cwd()+"/input.css" });
fs.writeFileSync("/tmp/tw-test/output.css", result.css);
console.log("done, length", result.css.length);
