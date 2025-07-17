# EC2 Tag Automation CDK

Automatically execute shell scripts on EC2 instances based on tags when they launch.

## Architecture

- **EventBridge**: Detects EC2 instance state changes
- **Lambda**: Processes tags and executes scripts via SSM
- **Systems Manager**: Runs shell scripts on EC2 instances

## Quick Start

```bash
# Install dependencies
yarn install

# Build Lambda function
yarn build

# Deploy
yarn deploy
```

## EC2 Instance Setup

1. **Create IAM Role for EC2**:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["ssm:UpdateInstanceInformation", "ssmmessages:*"],
         "Resource": "*"
       }
     ]
   }
   ```

2. **Launch EC2 with Tags**:

   - Key: `AutoRunScript:setup-environment`
   - Value: `development`

3. **Add Custom Scripts**:
   - Place `.sh` files in `packages/lambda/src/scripts/`
   - Scripts are automatically available after deployment

## Example Tags

| Tag Key                         | Tag Value     | Description                                 |
| ------------------------------- | ------------- | ------------------------------------------- |
| AutoRunScript:setup-environment | development   | Run setup-environment.sh with "development" |
| AutoRunScript:install-packages  | "nginx mysql" | Run install-packages.sh with "nginx mysql"  |

## Project Structure

```
├── infra/              # CDK infrastructure
├── packages/
│   └── lambda/         # Lambda function
│       └── src/
│           └── scripts/  # Your shell scripts here
└── README.md
```

See [packages/lambda/README.md](packages/lambda/README.md) for Lambda details.
