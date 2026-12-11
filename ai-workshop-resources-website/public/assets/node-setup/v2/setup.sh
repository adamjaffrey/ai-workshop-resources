#!/bin/sh
# General-purpose Node setup. Keep downloads private until verification succeeds.
set -eu
umask 077
die() { echo "Node setup: $*" >&2; exit 1; }
stage=$(mktemp -d)
lock=
cleanup() { rm -rf "$stage"; if [ -n "$lock" ]; then rmdir "$lock"; fi; }
trap cleanup EXIT
trap 'exit 1' HUP INT TERM
cd "$stage"
shell=${SHELL:-/bin/sh}
case "${shell##*/}" in bash|zsh|fish|sh) ;; *) die "Unsupported login shell: $shell";; esac
cat > probe <<'PROBE'
set -eu
node -e 'const [a,b]=process.versions.node.split(".").map(Number);process.exit(a>22||a===22&&b>=20?0:1)'
bin=$(dirname "$(node -p 'process.execPath')")
case "$bin" in */ai-workshop/node/*) exit 1;; esac
echo "Verified Node toolchain. Prepend this directory to PATH: $bin"
PROBE
# Discard the agent's PATH and session variables. Load the user's terminal configuration.
fresh() {
    env -i HOME="$HOME" NODE_SETUP_DIR="$stage" NODE_SETUP_PROBE="$stage/probe" USER="${USER:-}" LOGNAME="${LOGNAME:-}" SHELL="$shell" TERM=dumb \
        XDG_DATA_HOME="${XDG_DATA_HOME:-$HOME/.local/share}" XDG_CONFIG_HOME="${XDG_CONFIG_HOME:-$HOME/.config}" \
        ZDOTDIR="${ZDOTDIR:-$HOME}" PATH=/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin \
        "$shell" "${2:--lic}" "$1"
}
verify_terminal() {
    # Run the bare commands in the actual interactive shell (including its aliases).
    check='cd "$NODE_SETUP_DIR" && node --version && npm --version && npx --version && /bin/sh "$NODE_SETUP_PROBE"'
    result=$(fresh "$check") || return 1
    # Linux terminal emulators commonly start interactive non-login shells.
    if [ "$(uname -s)" = Linux ] && [ "${shell##*/}" != sh ]; then
        fresh "$check" -ic >/dev/null || return 1
    fi
    directory=$(printf '%s\n' "$result" | sed -n 's/^Verified Node toolchain. Prepend this directory to PATH: //p' | tail -1)
    [ -n "$directory" ] && [ -x "$directory/node" ] || return 1
    printf 'Verified Node toolchain. Prepend this directory to PATH: %s\n' "$directory"
}
if verify_terminal; then exit 0; fi
# Preserve an existing manager even when it supplies an incompatible or broken runtime.
for manager in nvm volta asdf mise nodenv n; do
    if fresh "type $manager" >/dev/null 2>&1; then die "Repair the existing $manager Node setup before continuing."; fi
done
case "$(uname -s):$(uname -m)" in
    Darwin:arm64|Darwin:x86_64) asset=fnm-macos.zip; hash=f046483e85c53b3278efe49a3620c8680f22efa58a8dabfd03eafc6b59b31a25;;
    Linux:x86_64) asset=fnm-linux.zip; hash=7807664f39d39fc518da1c35ba0181e4b3267603c4b1dedeb4b5fc6ae440a224;;
    Linux:arm64|Linux:aarch64) asset=fnm-arm64.zip; hash=4eaff58b2c5bf30d0934027572dd0b5bbb60d2a1af309230b53662d4b1d45599;;
    *) die 'Unsupported operating system or processor.';;
esac
fetch() { curl -fsSL --proto '=https' --proto-redir '=https' "$1" -o "$2"; }
verify() {
    if command -v sha256sum >/dev/null; then sum=$(sha256sum "$1"); else sum=$(shasum -a 256 "$1"); fi
    [ "${sum%% *}" = "$2" ] || die "Checksum mismatch for $1."
}
# Use fnm's native XDG data directory. Refuse to shadow a separately configured fnm.
root=${FNM_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/fnm}
case "$root" in /*) ;; *) die 'fnm requires an absolute user data directory.';; esac
mkdir -p "$root"
mkdir "$root/.setup-lock" || die 'Another setup is in progress.'
lock="$root/.setup-lock"
manager_path=$(fresh 'command -v fnm' 2>/dev/null | tail -1) || manager_path=
if [ -x "$manager_path" ]; then
    fnm=$manager_path
    detected=$(fresh 'fnm env --json' | sed -n 's/.*"FNM_DIR" *: *"\([^"]*\)".*/\1/p')
    [ -n "$detected" ] && [ "$detected" = "$root" ] || die 'Existing fnm uses another directory. Preserve its configuration.'
else
    fnm="$root/fnm"
fi
fetch "https://github.com/Schniz/fnm/releases/download/v1.39.0/$asset" fnm.zip
verify fnm.zip "$hash"
unzip -q fnm.zip -d manager
candidate=$(find manager -type f -name fnm)
[ -f "$candidate" ] || die 'Missing fnm executable.'
if [ -e "$fnm" ]; then
    cmp -s "$candidate" "$fnm" || die 'Existing fnm differs from the verified release. Preserve its installation.'
else
    install -m 755 "$candidate" "$root/.fnm.new"
    mv "$root/.fnm.new" "$fnm"
fi
export FNM_DIR="$root"
case "$(uname -s)" in
    Darwin) os=darwin; archive_ext=tar.gz ;;
    Linux) os=linux; archive_ext=tar.xz ;;
    *) die 'Unsupported operating system.' ;;
esac
case "$(uname -m)" in
    arm64|aarch64) arch=arm64 ;;
    x86_64|amd64) arch=x64 ;;
    *) die 'Unsupported processor.' ;;
esac
dist=https://nodejs.org/dist
fetch "$dist/index.tab" "$stage/index.tab"
# Select the highest stable version with an LTS codename (column named lts).
version=$(awk -F '\t' '
    NR==1 { for(i=1;i<=NF;i++) if($i=="lts") lts=i; next }
    lts && $lts!="" && $lts!="-" && $1 ~ /^v[0-9]+\.[0-9]+\.[0-9]+$/ {
        split(substr($1,2),v,"."); a=v[1]+0; b=v[2]+0; c=v[3]+0
        if(a>A || (a==A && (b>B || (b==B && c>C)))) { A=a; B=b; C=c; best=$1 }
    }
    END { print best }' "$stage/index.tab")
[ -n "$version" ] || die 'No LTS release found in the official release index.'
archive="node-$version-$os-$arch.$archive_ext"
fetch "$dist/$version/SHASUMS256.txt" "$stage/checksums"
expected=$(awk -v file="$archive" '$2==file {print $1}' "$stage/checksums")
[ "${#expected}" = 64 ] || die "No unique SHA-256 entry for $archive."
fetch "$dist/$version/$archive" "$stage/$archive"
verify "$stage/$archive" "$expected"
# fnm v1.39 stores each distribution under node-versions/vX.Y.Z/installation.
# Import the verified archive so only checked bytes can become the default.
mkdir -p "$root/node-versions"
target="$root/node-versions/$version"
if [ ! -e "$target" ]; then
    staging=$(mktemp -d "$root/node-versions/.setup.XXXXXXXX")
    trap 'rm -rf "$staging"; cleanup' EXIT
    mkdir "$staging/installation"
    tar -xf "$stage/$archive" -C "$staging/installation" --strip-components=1
    mv "$staging" "$target"
fi
bin="$target/installation/bin"
[ "$("$bin/node" --version)" = "$version" ] || die 'Unexpected Node version.'
PATH="$bin:$PATH" "$bin/npm" --version >/dev/null
PATH="$bin:$PATH" "$bin/npx" --version >/dev/null
"$fnm" default "$version"
# Quote literal paths for the startup file, including spaces and apostrophes.
quote() { printf "'"; printf '%s' "$1" | sed "s/'/'\\\\''/g"; printf "'"; }
kind=${shell##*/}
case "$kind" in
    fish)
        profile="${XDG_CONFIG_HOME:-$HOME/.config}/fish/conf.d/fnm.fish"
        # Fish also treats backslashes specially inside single quotes.
        case "$root$fnm" in *\\*|*"'"*) die 'Unsupported path for Fish configuration.';; esac
        line="set -gx FNM_DIR $(quote "$root"); fish_add_path $(quote "$(dirname "$fnm")"); fnm env --shell fish | source";;
    *)
        hook=$kind
        [ "$hook" != sh ] || hook=bash
        line="export FNM_DIR=$(quote "$root"); export PATH=$(quote "$(dirname "$fnm")"):\$PATH; eval \"\$(fnm env --shell $hook)\""
        case "$kind" in
            zsh) profile="${ZDOTDIR:-$HOME}/.zshrc";;
            bash) profile="$HOME/.bash_profile"; for f in "$HOME/.bash_profile" "$HOME/.bash_login" "$HOME/.profile"; do if [ -f "$f" ]; then profile=$f; break; fi; done;;
            sh) profile="$HOME/.profile";;
        esac;;
esac
append_hook() {
    mkdir -p "$(dirname "$1")"
    if ! grep -Fqx "$line" "$1" 2>/dev/null; then printf '\n%s\n' "$line" >> "$1"; fi
}
append_hook "$profile"
if [ "$kind" = bash ]; then append_hook "$HOME/.bashrc"; fi
verify_terminal || die 'Node, npm and npx failed in a fresh terminal.'
