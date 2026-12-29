#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");
const os = require("os");

const args = process.argv.slice(2);

if (args.includes("--help") || args.includes("-h")) {
  console.log(`
create-docgen-backend-skill — Install the docgen-python-backend AI agent skill

Usage:
  npx github:<YOUR_USERNAME>/create-docgen-backend-skill            Install into ./.agents/skills/ (current project)
  npx github:<YOUR_USERNAME>/create-docgen-backend-skill --global   Install into ~/.gemini/config/skills/ (all projects)

Options:
  -g, --global   Install globally across all local projects
  -h, --help     Show this help message
`);
  process.exit(0);
}

const isGlobal = args.includes("--global") || args.includes("-g");
const skillName = "docgen-python-backend";
const src = path.join(__dirname, "..", "skills", skillName);
const dest = isGlobal
  ? path.join(os.homedir(), ".gemini", "config", "skills", skillName)
  : path.join(process.cwd(), ".agents", "skills", skillName);

if (!fs.existsSync(src)) {
  console.error(`Error: Skill source directory not found at ${src}`);
  process.exit(1);
}

fs.mkdirSync(path.dirname(dest), { recursive: true });
fs.cpSync(src, dest, { recursive: true, force: true });

console.log(`\n✅ Installed "${skillName}" agent skill (${isGlobal ? "global" : "project-local"}):`);
console.log(`   ${dest}\n`);
console.log("Next step:");
console.log('   Ask your AI agent: "Use the docgen-python-backend skill to scaffold the MVP backend."\n');
