#!/bin/bash
set -euo pipefail

echo "Setting up environment: $ARGS"

case "$ARGS" in
  "development")
    echo "Configuring development environment..."
    apt-get update -y
    apt-get install -y \
      git \
      vim \
      curl \
      wget \
      htop \
      build-essential \
      python3-pip
    
    echo "Installing Docker..."
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    
    echo "Installing Node.js..."
    curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
    apt-get install -y nodejs
    
    echo "Development environment setup complete"
    ;;
    
  "production")
    echo "Configuring production environment..."
    apt-get update -y
    apt-get upgrade -y
    
    echo "Installing monitoring tools..."
    apt-get install -y \
      cloudwatch-agent \
      collectd
    
    echo "Installing and configuring nginx..."
    apt-get install -y nginx
    systemctl enable nginx
    systemctl start nginx
    
    echo "Configuring firewall..."
    ufw allow 'Nginx Full'
    ufw allow OpenSSH
    ufw --force enable
    
    echo "Setting up log rotation..."
    cat > /etc/logrotate.d/nginx << EOF
/var/log/nginx/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        systemctl reload nginx
    endscript
}
EOF
    
    echo "Production environment setup complete"
    ;;
    
  *)
    echo "Unknown environment: $ARGS"
    echo "Usage: $0 [development|production]"
    exit 1
    ;;
esac