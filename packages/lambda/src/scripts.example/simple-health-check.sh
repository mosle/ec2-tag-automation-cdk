#!/bin/bash
set -euo pipefail

echo "Running health check..."

# Check disk space
echo "Checking disk space..."
df -h

# Check memory usage
echo "Checking memory usage..."
free -h

# Check system load
echo "Checking system load..."
uptime

# Check running processes
echo "Checking critical processes..."
ps aux | grep -E "(sshd|systemd)" | head -5

# Check network connectivity
echo "Checking network connectivity..."
ping -c 3 8.8.8.8 || echo "Network connectivity check failed"

echo "Health check completed"