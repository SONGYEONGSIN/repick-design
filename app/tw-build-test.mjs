import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";
import fs from "fs";

const css = `@import "tailwindcss";`;
const result = await postcss([tailwindcss({ base: "/tmp/tw-test" })]).process(css, { from: "/tmp/tw-test/input.css" });
fs.writeFileSync("/tmp/tw-test/output.css", result.css);
console.log("done, length", result.css.length);
