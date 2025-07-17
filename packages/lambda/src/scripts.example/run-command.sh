#!/bin/bash
set -euo pipefail

echo "Executing custom command: $ARGS"

# Safety check - prevent dangerous commands
if [[ "$ARGS" =~ (rm|delete|format|fdisk|dd|mkfs) ]]; then
  echo "Error: Potentially dangerous command detected"
  echo "Commands containing rm, delete, format, fdisk, dd, or mkfs are not allowed"
  exit 1
fi

# Execute the command
echo "Running: $ARGS"
eval "$ARGS"

echo "Command execution complete"