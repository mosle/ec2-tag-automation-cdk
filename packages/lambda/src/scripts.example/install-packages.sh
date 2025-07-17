#!/bin/bash
set -euo pipefail

echo "Installing packages: $ARGS"

if [ -z "$ARGS" ]; then
  echo "Error: No packages specified"
  echo "Usage: Tag value should contain space-separated package names"
  echo "Example: 'nginx php mysql'"
  exit 1
fi

# Detect OS
if [ -f /etc/debian_version ]; then
  PACKAGE_MANAGER="apt-get"
  UPDATE_CMD="apt-get update -y"
  INSTALL_CMD="apt-get install -y"
elif [ -f /etc/redhat-release ]; then
  PACKAGE_MANAGER="yum"
  UPDATE_CMD="yum update -y"
  INSTALL_CMD="yum install -y"
elif [ -f /etc/amazon-linux-release ]; then
  PACKAGE_MANAGER="yum"
  UPDATE_CMD="yum update -y"
  INSTALL_CMD="yum install -y"
else
  echo "Error: Unsupported operating system"
  exit 1
fi

echo "Detected package manager: $PACKAGE_MANAGER"
echo "Updating package lists..."
$UPDATE_CMD

# Parse packages from ARGS
IFS=' ' read -ra PACKAGES <<< "$ARGS"

# Install each package
for package in "${PACKAGES[@]}"; do
  echo "Installing $package..."
  if $INSTALL_CMD "$package"; then
    echo "✓ Successfully installed $package"
  else
    echo "✗ Failed to install $package"
  fi
done

echo "Package installation complete"