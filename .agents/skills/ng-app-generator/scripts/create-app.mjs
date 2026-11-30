#!/usr/bin/env node
// Creates a new Angular app from this skill's template: the design-system-free base plus the overlay of one design
// system, with the stored config files under their real names (`_gitignore` → `.gitignore`), the placeholders filled
// in and the curated skills copied from the folders next to this skill.
//
//   node <skill>/scripts/create-app.mjs <folder> --name orders-app --title "Orders" --prefix app \
//     --design-system ng-components                                  create the app
//   node <skill>/scripts/create-app.mjs <folder> --install          pnpm install, the design system's commands, format
//   node <skill>/scripts/create-app.mjs <folder> --design-system spartan --replace
//                                                                    swap the design system of an existing app
//   node <skill>/scripts/create-app.mjs --list                      the design systems
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const skillDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baseDir = join(skillDir, 'assets/template/base');
const overlaysDir = join(skillDir, 'assets/template/overlays');
const RECORD = 'design-system.json';
const MARKER_START = 'design-system:start';
const MARKER_END = 'design-system:end';

// config files are stored under another name, so they never act on the repository the skill lives in
const STORED_NAMES = {
  '_AGENTS.md': 'AGENTS.md',
  '_README.md': 'README.md',
  _claude: '.claude',
  _clinerules: '.clinerules',
  _cursorrules: '.cursorrules',
  _editorconfig: '.editorconfig',
  '_eslint.config.js': 'eslint.config.js',
  _gemini: '.gemini',
  _github: '.github',
  _gitignore: '.gitignore',
  _husky: '.husky',
  _junie: '.junie',
  '_pnpm-workspace.yaml': 'pnpm-workspace.yaml',
  '_postcssrc.json': '.postcssrc.json',
  '_prettier.config.js': 'prettier.config.js',
  _prettierignore: '.prettierignore',
  _windsurf: '.windsurf',
};

const fail = (message) => {
  console.error(`create-app: ${message}`);
  process.exit(1);
};

const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));
const writeJson = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const sorted = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
const designSystems = () => readdirSync(overlaysDir).filter((id) => existsSync(join(overlaysDir, id, 'overlay.json')));
// the skills every app gets and the ones that travel with one design system
const skills = () => readJson(join(skillDir, 'assets/skills.json'));

function readOverlay(id) {
  if (!id || !designSystems().includes(id)) {
    fail(`unknown design system "${id ?? ''}" – choose one of: ${designSystems().join(', ')}`);
  }
  return { id, ...readJson(join(overlaysDir, id, 'overlay.json')) };
}

function realName(stored) {
  if (!stored.startsWith('_')) {
    return stored;
  }
  return STORED_NAMES[stored] ?? fail(`"${stored}" has no real name – add it to STORED_NAMES in create-app.mjs`);
}

// every file below a folder, as paths relative to it
function filesBelow(dir, prefix = '') {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? filesBelow(path, `${prefix}${entry}/`) : [`${prefix}${entry}`];
  });
}

// fills in the placeholders; LF everywhere, also from a CRLF checkout (Windows): sh fails on a CRLF pre-commit hook
const fill = (text, values) =>
  [
    ['tpl-app-name', values.name],
    ['Tpl App Title', values.title],
    ['tplprefix', values.prefix],
  ].reduce((result, [token, value]) => result.replaceAll(token, value), text.replaceAll('\r\n', '\n'));

// copies a template folder into the app under the real names and returns the files it wrote
function copyTemplate(sourceDir, appDir, values) {
  const written = [];
  for (const entry of readdirSync(sourceDir)) {
    const source = join(sourceDir, entry);
    const target = realName(entry);
    cpSync(source, join(appDir, target), { recursive: true });
    written.push(...(statSync(source).isDirectory() ? filesBelow(source, `${target}/`) : [target]));
  }
  for (const file of written) {
    const path = join(appDir, file);
    const text = readFileSync(path, 'utf8');
    const filled = fill(text, values);
    if (filled !== text) {
      writeFileSync(path, filled);
    }
  }
  return written.sort();
}

// puts `content` between the two marker lines of a file; both lines stay, so the step can be repeated
function fillMarkers(path, content) {
  const text = readFileSync(path, 'utf8');
  const pattern = new RegExp(`^(.*${MARKER_START}.*\\n)[\\s\\S]*?^(.*${MARKER_END}.*\\n)`, 'm');
  if (!pattern.test(text)) {
    fail(`${path} has no ${MARKER_START} / ${MARKER_END} lines – restore them before changing the design system`);
  }
  writeFileSync(
    path,
    text.replace(pattern, (_, start, end) => `${start}${content}${end}`),
  );
}

function copySkills(appDir, names) {
  if (names.length === 0) {
    return;
  }
  const missing = [];
  for (const name of names) {
    const source = join(skillDir, '..', name);
    if (existsSync(join(source, 'SKILL.md'))) {
      cpSync(source, join(appDir, '.agents/skills', name), { recursive: true });
    } else {
      missing.push(name);
    }
  }
  console.log(`Skills: copied ${names.length - missing.length} into .agents/skills/.`);
  if (missing.length > 0) {
    console.log(`Skills: skipped ${missing.length}, not found next to this skill: ${missing.join(', ')}.`);
  }
}

function applyOverlay(appDir, template, values) {
  const overlayDir = join(overlaysDir, template.id);
  // the commands of an overlay may name the app
  const overlay = JSON.parse(fill(JSON.stringify(template), values));
  const files = copyTemplate(join(overlayDir, 'files'), appDir, values);

  const packagePath = join(appDir, 'package.json');
  const packageJson = readJson(packagePath);
  packageJson.dependencies = sorted({ ...packageJson.dependencies, ...overlay.dependencies });
  packageJson.devDependencies = sorted({ ...packageJson.devDependencies, ...overlay.devDependencies });
  writeJson(packagePath, packageJson);

  const angularPath = join(appDir, 'angular.json');
  const angularJson = readJson(angularPath);
  angularJson.projects[values.name].architect.build.options.styles = overlay.styles;
  writeJson(angularPath, angularJson);

  const guidance = fill(readFileSync(join(overlayDir, 'coding-standards.md'), 'utf8'), values);
  fillMarkers(join(appDir, 'CODING_STANDARDS.md'), `\n${guidance.trim()}\n\n`);
  const ignores = overlay.lintIgnores?.length
    ? `  {\n    ignores: ${JSON.stringify(overlay.lintIgnores).replaceAll('"', "'")},\n  },\n`
    : '';
  fillMarkers(join(appDir, 'eslint.config.js'), ignores);
  fillMarkers(join(appDir, '.gitignore'), (overlay.gitIgnores ?? []).map((line) => `${line}\n`).join(''));

  // the record of what the design system brought: `--install` and `--replace` read it
  const { status: _status, ...record } = overlay;
  writeJson(join(appDir, RECORD), { ...record, files });
  copySkills(appDir, skills().designSystems[overlay.id] ?? []);
}

// a folder that only held files of the design system goes with them
function removeEmptyParents(appDir, path) {
  for (let dir = dirname(path); dir !== '.' && existsSync(join(appDir, dir)); dir = dirname(dir)) {
    if (readdirSync(join(appDir, dir)).length > 0) {
      return;
    }
    rmSync(join(appDir, dir), { recursive: true });
  }
}

function removeOverlay(appDir, record, next) {
  const packagePath = join(appDir, 'package.json');
  const packageJson = readJson(packagePath);
  for (const group of ['dependencies', 'devDependencies']) {
    for (const name of Object.keys(record[group] ?? {})) {
      if (!(name in { ...next.dependencies, ...next.devDependencies })) {
        delete packageJson[group][name];
      }
    }
  }
  writeJson(packagePath, packageJson);
  for (const path of [...record.files, ...(record.generated ?? [])]) {
    rmSync(join(appDir, path), { recursive: true, force: true });
    removeEmptyParents(appDir, path);
  }
  for (const name of skills().designSystems[record.id] ?? []) {
    rmSync(join(appDir, '.agents/skills', name), { recursive: true, force: true });
  }
}

function create(target, options) {
  const values = { name: options.name, title: options.title, prefix: options.prefix };
  if (!target || !values.name || !values.title || !values.prefix || !options['design-system']) {
    fail(
      'usage: create-app.mjs <folder> --name <app-name> --title "<App title>" --prefix <prefix> ' +
        `--design-system <${designSystems().join('|')}>`,
    );
  }
  if (!/^[a-z][a-z0-9]*(-[a-z0-9]+)*$/.test(values.name)) {
    fail(`the app name "${values.name}" must be kebab-case, e.g. orders-app`);
  }
  // the title lands in TypeScript strings and HTML, so it stays plain text
  if (!/^[\p{L}\p{N}][\p{L}\p{N} .,&()-]*$/u.test(values.title)) {
    fail(`the title "${values.title}" may only contain letters, digits, spaces and . , & ( ) -`);
  }
  // the prefix is used as is in element selectors (prefix-root) and in camelCase directive selectors (prefixTooltip)
  if (!/^[a-z][a-z0-9]*$/.test(values.prefix)) {
    fail(`the selector prefix "${values.prefix}" must be lowercase letters and digits, e.g. app`);
  }
  const overlay = readOverlay(options['design-system']);
  const appDir = resolve(target);
  if (existsSync(appDir) && readdirSync(appDir).length > 0) {
    fail(`${appDir} is not empty – choose a new folder`);
  }

  copyTemplate(baseDir, appDir, values);
  applyOverlay(appDir, overlay, values);
  copySkills(appDir, skills().always);
  console.log(`Created ${values.name} with ${overlay.title} in ${appDir}.`);
  console.log(`Next: git -C "${appDir}" init, then node ${process.argv[1]} "${appDir}" --install`);
}

// A design system's CLI may start pnpm without a shell. That fails with ENOEXEC when the pnpm on the PATH is a launcher
// script without a shebang, which pnpm ships until its own install script has run; such a CLI gets a wrapper it can
// start.
function environment() {
  if (process.platform === 'win32' || spawnSync('pnpm', ['--version']).error?.code !== 'ENOEXEC') {
    return process.env;
  }
  const launcher = spawnSync('command -v pnpm', { shell: true, encoding: 'utf8' }).stdout.trim();
  const wrapperDir = mkdtempSync(join(tmpdir(), 'pnpm-wrapper-'));
  writeFileSync(join(wrapperDir, 'pnpm'), `#!/bin/sh\nexec sh "${launcher}" "$@"\n`, { mode: 0o755 });
  process.on('exit', () => rmSync(wrapperDir, { recursive: true, force: true }));
  return { ...process.env, PATH: `${wrapperDir}${delimiter}${process.env.PATH}` };
}

function run(command, appDir, env) {
  console.log(`\n$ ${command}`);
  // the commands come from the overlay file of this skill, never from user input
  const result = spawnSync(command, { cwd: appDir, env, shell: true, stdio: 'inherit' });
  if (result.status !== 0) {
    fail(`"${command}" failed in ${appDir} – fix the cause and run --install again`);
  }
}

function readRecord(appDir) {
  const path = join(appDir, RECORD);
  return existsSync(path) ? readJson(path) : fail(`${appDir} has no ${RECORD} – it was not created by this skill`);
}

function install(target) {
  const appDir = resolve(target ?? '.');
  const record = readRecord(appDir);
  if (!existsSync(join(appDir, '.git'))) {
    console.log('No Git repository yet: the pre-commit hook is only installed after "git init" and "pnpm install".');
  }
  const env = environment();
  run('pnpm install', appDir, env);
  // a setup command of the design system runs once: a second run of e.g. a theme generator would write its lines again
  for (const command of (record.afterInstall ?? []).filter((entry) => !record.completed?.includes(entry))) {
    run(command, appDir, env);
    record.completed = [...(record.completed ?? []), command];
    writeJson(join(appDir, RECORD), record);
  }
  run('pnpm format', appDir, env);
  console.log(`\nInstalled ${record.title} in ${appDir}.`);
}

function replace(target, options) {
  const appDir = resolve(target ?? '.');
  const record = readRecord(appDir);
  const overlay = readOverlay(options['design-system']);
  // the three values the app was created with, read back from the app
  const { projects } = readJson(join(appDir, 'angular.json'));
  const [name] = Object.keys(projects);
  const values = {
    name,
    title: readFileSync(join(appDir, 'src/index.html'), 'utf8').match(/<title>(.*)<\/title>/)?.[1] ?? name,
    prefix: projects[name].prefix,
  };

  removeOverlay(appDir, record, overlay);
  applyOverlay(appDir, overlay, values);
  console.log(`Replaced ${record.title} with ${overlay.title} in ${appDir}.`);
  for (const note of record.leftBehind ?? []) {
    console.log(`Remove by hand: ${note}`);
  }
  console.log(`Next: node ${process.argv[1]} "${appDir}" --install, then rebuild the screens on ${overlay.title}.`);
}

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: 'string' },
    title: { type: 'string' },
    prefix: { type: 'string' },
    'design-system': { type: 'string' },
    install: { type: 'boolean' },
    replace: { type: 'boolean' },
    list: { type: 'boolean' },
  },
});
const [target] = positionals;

if (options.list) {
  for (const id of designSystems()) {
    const overlay = readOverlay(id);
    console.log(`${id}\t${overlay.status}\t${overlay.title} – ${overlay.docs}`);
  }
} else if (options.install) {
  install(target);
} else if (options.replace) {
  replace(target, options);
} else {
  create(target, options);
}
