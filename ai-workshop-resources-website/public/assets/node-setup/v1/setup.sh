#!/bin/sh
# Workshop Node setup v1. Run with /bin/sh; npm and npx come with Node.
set -eu
die() { echo "Node setup: $*" >&2; exit 1; }
tools_work() {
    node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 20) ? 0 : 1)' &&
        npm --version && npx --version
}
if tools_work >/dev/null 2>&1; then
    echo 'Node, npm and npx verified on the current PATH.'
    exit 0
fi

root="${XDG_DATA_HOME:-$HOME/.local/share}/ai-workshop/node"
# A completion marker is created only after the extracted bundle passes all checks.
for marker in "$root"/bundle.*/ready; do
    [ -f "$marker" ] || continue
    bin=${marker%/ready}/bin
    [ -x "$bin/node" ] && [ -x "$bin/npm" ] && [ -x "$bin/npx" ] || continue
    if (PATH="$bin:$PATH"; tools_work) >/dev/null 2>&1; then
        echo "Verified Node toolchain. Prepend this directory to PATH: $bin"
        exit 0
    fi
done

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
umask 077
mkdir -p "$root"
stage=$(mktemp -d "$root/bundle.XXXXXXXX")
cleanup() { [ -f "$stage/ready" ] || rm -rf "$stage"; }
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

fetch() { curl --fail --silent --show-error --location --proto '=https' --proto-redir '=https' "$1" -o "$2"; }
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
if command -v sha256sum >/dev/null 2>&1; then
    digest=$(sha256sum "$stage/$archive")
else
    digest=$(shasum -a 256 "$stage/$archive")
fi
[ "${digest%% *}" = "$expected" ] || die "Checksum mismatch for $archive."
tar -xf "$stage/$archive" -C "$stage" --strip-components=1
rm "$stage/$archive" "$stage/checksums" "$stage/index.tab"
bin="$stage/bin"
for tool in node npm npx; do [ -x "$bin/$tool" ] || die "Missing bundled $tool."; done
export PATH="$bin:$PATH"
[ "$(node --version)" = "$version" ] && tools_work >/dev/null || die 'Bundle verification failed.'
touch "$stage/ready"
echo "Verified Node toolchain. Prepend this directory to PATH: $bin"
