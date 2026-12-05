#!/bin/bash
# FINITE ORACLE . launcher
# one binary (llama-server), one model file, one handwritten html page, one shell script.
#
#   ./oracle.sh fetch        download the surviving weights (the only step that needs internet)
#   ./oracle.sh              wake the oracle (works with wifi off)
#   ./oracle.sh --measure    same, plus real power readings via macOS powermetrics (asks for your password)
#   ./oracle.sh pack         make a seed archive to hand over on a usb stick
#
# everything this script does is printed. nothing is hidden.

set -u
cd "$(dirname "$0")" || exit 1
ROOT="$(pwd)"

MODEL_NAME="OLMo-2-0425-1B-Instruct-Q4_K_M.gguf"
MODEL_URL="https://huggingface.co/allenai/OLMo-2-0425-1B-Instruct-GGUF/resolve/main/$MODEL_NAME"
MODEL="${ORACLE_MODEL:-$ROOT/models/$MODEL_NAME}"
PORT="${ORACLE_PORT:-8080}"
WWW="${ORACLE_WWW:-$ROOT/www-v2}"
STATE="$ROOT/.state"
TELEMETRY="$WWW/telemetry.json"

say() { printf '  %s\n' "$*"; }
line() { printf '  %s\n' "................................................................"; }

# ------------------------------------------------------------------ fetch
if [ "${1:-}" = "fetch" ]; then
  mkdir -p "$ROOT/models"
  line; say "FETCHING SURVIVING WEIGHTS"; say "$MODEL_URL"; line
  curl -L --fail --progress-bar -o "$ROOT/models/$MODEL_NAME.part" "$MODEL_URL" || { say "download failed"; exit 1; }
  mv "$ROOT/models/$MODEL_NAME.part" "$ROOT/models/$MODEL_NAME"
  say "fingerprinting (sha256) ..."
  (cd "$ROOT/models" && shasum -a 256 "$MODEL_NAME" | tee SHA256SUMS)
  say "done. you can turn wifi off now. forever, if you like."
  exit 0
fi

# ------------------------------------------------------------------ pack
if [ "${1:-}" = "pack" ]; then
  OUT="$ROOT/../finite-oracle-seed.tar"
  say "packing seed archive (model + page + script + docs) ..."
  tar -cf "$OUT" -C "$ROOT/.." --exclude ".state" --exclude "telemetry.json" --exclude "model.json" "$(basename "$ROOT")"
  ls -lh "$OUT" | awk '{print "  " $5 "  " $9}'
  say "copy this to a usb stick. untar anywhere. install llama.cpp. run ./oracle.sh"
  exit 0
fi

# ------------------------------------------------------------------ preflight
command -v llama-server >/dev/null 2>&1 || { say "llama-server not found. install it:  brew install llama.cpp"; exit 1; }
[ -f "$MODEL" ] || { say "no weights at $MODEL"; say "run:  ./oracle.sh fetch   (needs internet once)"; exit 1; }

MEASURE=0
[ "${1:-}" = "--measure" ] && MEASURE=1
OS="$(uname -s)"
mkdir -p "$STATE"
rm -f "$STATE/power_mw"

# ------------------------------------------------------------------ model card (written once)
MODEL_BYTES=$(wc -c < "$MODEL" | tr -d ' ')
SHA=""
if [ -f "$ROOT/models/SHA256SUMS" ]; then SHA=$(awk '{print $1}' "$ROOT/models/SHA256SUMS" | head -1); fi
LLAMA_VERSION=$(llama-server --version 2>&1 | grep -i version | head -1 | tr -d '"\\')
cat > "$WWW/model.json" <<EOF
{"file":"$(basename "$MODEL")","bytes":$MODEL_BYTES,"sha256":"$SHA","engine":"$LLAMA_VERSION","host":"$(uname -m) $(uname -s) $(uname -r)"}
EOF

# ------------------------------------------------------------------ power (optional, real)
PM_PID=""
if [ "$MEASURE" = "1" ]; then
  if [ "$OS" = "Darwin" ]; then
    say "powermetrics needs admin rights to read the power rails. enter your password:"
    sudo -v || { say "no password, no measurement. continuing with estimates."; MEASURE=0; }
  else
    MEASURE=0; say "--measure is macOS only for now. continuing with estimates."
  fi
fi
if [ "$MEASURE" = "1" ]; then
  # Combined Power = CPU + GPU + ANE in milliwatts, sampled once per second.
  ( sudo powermetrics --samplers cpu_power,gpu_power -i 1000 2>/dev/null | while IFS= read -r l; do
      case "$l" in
        *"Combined Power"*) echo "$l" | grep -Eo '[0-9]+ mW' | grep -Eo '[0-9]+' > "$STATE/power_mw.tmp" && mv "$STATE/power_mw.tmp" "$STATE/power_mw" ;;
      esac
    done ) &
  PM_PID=$!
fi

# ------------------------------------------------------------------ telemetry sidecar (1 Hz)
# reads only this machine. writes www/telemetry.json, which the page polls.
telemetry() {
  while :; do
    if [ "$OS" = "Darwin" ]; then
      ROUTE=$(route -n get default 2>/dev/null | awk '/interface:/{print $2}')
      WIFI=$(networksetup -getairportpower en0 2>/dev/null | awk '{print $NF}')
      B=$(pmset -g batt 2>/dev/null)
      BATT=$(echo "$B" | grep -Eo '[0-9]+%' | head -1 | tr -d '%')
      SRC=$(echo "$B" | head -1 | grep -Eo "'[^']+'" | tr -d "'")
    else
      ROUTE=$(ip route show default 2>/dev/null | awk '{print $5; exit}')
      WIFI=""
      BATT=$(cat /sys/class/power_supply/BAT*/capacity 2>/dev/null | head -1)
      SRC=$(cat /sys/class/power_supply/AC*/online 2>/dev/null | head -1 | sed 's/1/AC Power/;s/0/Battery Power/')
    fi
    NPROC=$(ps -A -o pid= | wc -l | tr -d ' ')
    LOAD=$(uptime | sed 's/.*load average[s]*: //' | awk '{gsub(",","",$1); print $1}')
    TOP=$(ps -Ao pcpu=,rss=,comm= -r 2>/dev/null | head -6 | awk '{c=$1; r=$2; $1=""; $2=""; n=$0; sub(/^ +/,"",n); sub(/.*\//,"",n); gsub(/"/,"",n); printf "%s{\"cpu\":%s,\"rss\":%s,\"name\":\"%s\"}", (NR>1?",":""), c, r, n}')
    LS=$(ps -Ao pcpu=,rss=,comm= | grep 'llama-server' | grep -v grep | head -1 | awk '{printf "{\"cpu\":%s,\"rss\":%s}", $1, $2}')
    PW=$(cat "$STATE/power_mw" 2>/dev/null)
    cat > "$TELEMETRY.tmp" <<EOF
{"t":$(date +%s),"route":"${ROUTE}","wifi":"${WIFI}","battery":${BATT:-null},"source":"${SRC}","procs":${NPROC:-0},"load":${LOAD:-0},"top":[${TOP}],"llama":${LS:-null},"power_mw":${PW:-null},"measure":${MEASURE}}
EOF
    mv "$TELEMETRY.tmp" "$TELEMETRY"
    sleep 1
  done
}
telemetry &
TEL_PID=$!

cleanup() {
  echo; say "powering down."
  kill "$TEL_PID" 2>/dev/null
  [ -n "${LS_PID:-}" ] && kill "$LS_PID" 2>/dev/null
  [ -n "$PM_PID" ] && { kill "$PM_PID" 2>/dev/null; sudo pkill -x powermetrics 2>/dev/null; }
  rm -f "$TELEMETRY" "$TELEMETRY.tmp"
  exit 0
}
trap cleanup INT TERM

# ------------------------------------------------------------------ wake
clear 2>/dev/null
line
say "FINITE ORACLE . UNIT 01"
say "weights   $(basename "$MODEL")  ($((MODEL_BYTES / 1048576)) MB)"
say "engine    llama-server  ($LLAMA_VERSION)"
say "page      www/index.html  ($(wc -c < "$WWW/index.html" | tr -d ' ') bytes, handwritten)"
if [ -n "$(route -n get default 2>/dev/null | awk '/interface:/{print $2}')" ]; then
  say "network   a route to the internet exists. turn wifi off for the real thing."
else
  say "network   no route out. good."
fi
[ "$MEASURE" = "1" ] && say "power     MEASURED via powermetrics (cpu+gpu+ane)" || say "power     ESTIMATED (run with --measure for real readings)"
line
say "open  http://127.0.0.1:$PORT  in a browser on this machine"
say "ctrl+c to let it sleep"
line

llama-server -m "$MODEL" --path "$WWW" --host 127.0.0.1 --port "$PORT" -c 2048 -ngl 99 > "$STATE/llama.log" 2>&1 &
LS_PID=$!
wait $LS_PID
CODE=$?
if [ "$CODE" != "0" ]; then say "llama-server stopped (code $CODE). last lines of .state/llama.log:"; tail -n 15 "$STATE/llama.log"; fi
cleanup
