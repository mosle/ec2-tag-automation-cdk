#!/bin/bash
set -euo pipefail

# デプロイキーをセットアップ（初回のみ必要）
# ARGSにはSSH秘密鍵のS3パスを指定（例: "s3://my-bucket/deploy-keys/id_rsa"）

if [ -z "$ARGS" ]; then
  echo "Error: S3 path to SSH key required"
  echo "Example: s3://my-bucket/deploy-keys/id_rsa"
  exit 1
fi

S3_KEY_PATH="$ARGS"
SSH_DIR="/home/ec2-user/.ssh"

echo "Setting up deployment SSH key from: $S3_KEY_PATH"

# ec2-userとして実行
sudo -u ec2-user bash << EOF
set -euo pipefail

# .sshディレクトリを作成
mkdir -p ${SSH_DIR}
chmod 700 ${SSH_DIR}

# S3から秘密鍵をダウンロード
aws s3 cp "${S3_KEY_PATH}" ${SSH_DIR}/id_rsa
chmod 600 ${SSH_DIR}/id_rsa

# known_hostsにGitHubを追加（または他のGitホスト）
ssh-keyscan -H github.com >> ${SSH_DIR}/known_hosts
ssh-keyscan -H bitbucket.org >> ${SSH_DIR}/known_hosts
ssh-keyscan -H gitlab.com >> ${SSH_DIR}/known_hosts

echo "SSH key setup complete"
EOF