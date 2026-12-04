#!/usr/bin/env bash
set -euo pipefail

if [[ "$(uname -s)" != "Linux" ]]; then
  echo "This launcher installer supports Linux only." >&2
  exit 1
fi

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
electron_binary="$project_root/node_modules/electron/dist/electron"
app_directory="$project_root/dist"
icon_source="$project_root/assets/google-profile-manager.svg"
data_dir="${XDG_DATA_HOME:-"$HOME/.local/share"}"
applications_dir="$data_dir/applications"
icons_dir="$data_dir/icons"
desktop_file="$applications_dir/google-profile-manager.desktop"

if [[ ! -x "$electron_binary" ]]; then
  echo "Electron is not installed. Run npm install in $project_root first." >&2
  exit 1
fi

if [[ ! -f "$icon_source" ]]; then
  echo "App icon not found: $icon_source" >&2
  exit 1
fi

(
  cd "$project_root"
  npm run build
)

app_main="$(node - "$project_root/package.json" "$project_root" <<'NODE'
const fs = require('fs');
const path = require('path');
const packagePath = process.argv[2];
const projectRoot = process.argv[3];
const configuredMain = require(packagePath).main;
const sourceMain = [
  ['src/main/main.ts', 'main.js'],
  ['src/main/index.ts', 'index.js']
].find(([source]) => fs.existsSync(path.join(projectRoot, source)));
const candidates = [
  sourceMain && path.join(projectRoot, 'dist', sourceMain[1]),
  configuredMain && path.resolve(projectRoot, configuredMain),
  path.join(projectRoot, 'dist/main.js'),
  path.join(projectRoot, 'dist/index.js')
].filter(Boolean);
const entryPoint = candidates.find(candidate => fs.existsSync(candidate));
if (!entryPoint) {
  console.error('Build did not create an Electron main-process entry point.');
  process.exit(1);
}
process.stdout.write(path.basename(entryPoint));
NODE
)" || exit 1

if [[ ! -f "$app_directory/$app_main" ]]; then
  echo "Build did not create the expected entry point: $app_directory/$app_main" >&2
  exit 1
fi

mkdir -p "$applications_dir" "$icons_dir"
cp "$icon_source" "$icons_dir/google-profile-manager.svg"
node - "$project_root/package.json" "$app_directory/package.json" "$app_main" <<'NODE'
const fs = require('fs');
const appPackage = require(process.argv[2]);
fs.writeFileSync(process.argv[3], JSON.stringify({
  name: appPackage.name,
  main: process.argv[4]
}, null, 2) + '\n');
NODE

quote_desktop_arg() {
  local value="${1//\\/\\\\}"
  value="${value//\"/\\\"}"
  printf '"%s"' "$value"
}

{
  printf '[Desktop Entry]\n'
  printf 'Version=1.0\n'
  printf 'Type=Application\n'
  printf 'Name=Google Account Manager\n'
  printf 'Comment=Manage multiple Google accounts\n'
  printf 'Exec='
  quote_desktop_arg "$electron_binary"
  printf ' '
  quote_desktop_arg "$app_directory"
  printf '\n'
  printf 'Icon=google-profile-manager\n'
  printf 'Terminal=false\n'
  printf 'Categories=Utility;\n'
} > "$desktop_file"

echo "Launcher installed: $desktop_file"
