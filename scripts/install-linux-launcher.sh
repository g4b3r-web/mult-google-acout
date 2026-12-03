#!/usr/bin/env bash
set -euo pipefail

if [[ "$(uname -s)" != "Linux" ]]; then
  echo "This launcher installer supports Linux only." >&2
  exit 1
fi

project_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
electron_binary="$project_root/node_modules/electron/dist/electron"
main_bundle="$project_root/dist/main.js"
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

if [[ ! -f "$main_bundle" ]]; then
  echo "Build did not create the expected entry point: $main_bundle" >&2
  exit 1
fi

mkdir -p "$applications_dir" "$icons_dir"
cp "$icon_source" "$icons_dir/google-profile-manager.svg"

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
  quote_desktop_arg "$main_bundle"
  printf '\n'
  printf 'Icon=google-profile-manager\n'
  printf 'Terminal=false\n'
  printf 'Categories=Utility;\n'
} > "$desktop_file"

echo "Launcher installed: $desktop_file"
