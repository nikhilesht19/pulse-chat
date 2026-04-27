#!/bin/bash
export PATH="$PATH:/c/Program Files/Go/bin"
set -a
source "$(dirname "$0")/config.env"
set +a
cd "$(dirname "$0")/backend"
echo "Starting PulseChat backend on port ${SERVER_PORT:-8080}..."
go run main.go
