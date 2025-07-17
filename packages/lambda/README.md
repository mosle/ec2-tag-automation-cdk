# EC2 Tag Automation Lambda

Lambda function that automatically executes shell scripts based on EC2 instance tags at launch.

## Prerequisites

### EC2 Instance Requirements

1. **SSM Agent**: Must be installed and running (pre-installed on Amazon Linux 2, Ubuntu 20.04+)
2. **IAM Role**: Instance must have an IAM role with the following permissions:
   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": [
           "ssm:UpdateInstanceInformation",
           "ssmmessages:CreateControlChannel",
           "ssmmessages:CreateDataChannel",
           "ssmmessages:OpenControlChannel",
           "ssmmessages:OpenDataChannel"
         ],
         "Resource": "*"
       }
     ]
   }
   ```
3. **Network**: Instance must be able to reach SSM endpoints (via Internet Gateway, NAT Gateway, or VPC Endpoints)
4. **Region**: Instance must be in a region where Systems Manager is available

## Usage

### 1. Adding Scripts

Simply place `.sh` files in the `src/scripts/` directory and they will be automatically available.

```bash
# Example: Add a custom script
cp my-custom-script.sh src/scripts/
```

### 2. Tag Configuration

Configure EC2 instance tags as follows:

Only tags with the `AutoRunScript:` prefix are processed. Tag values are passed as arguments:

| Tag Key | Tag Value | Script Executed | Description |
|---------|-----------|-----------------|-------------|
| AutoRunScript:setup-environment | development | setup-environment.sh | $ARGS="development" |
| AutoRunScript:setup-environment | production | setup-environment.sh | $ARGS="production" |
| AutoRunScript:install-packages | "nginx php mysql" | install-packages.sh | $ARGS="nginx php mysql" |
| AutoRunScript:simple-health-check | none | simple-health-check.sh | No $ARGS variable |
| AutoRunScript:install-docker | - | install-docker.sh | No $ARGS variable |

### 3. Sample Scripts

Sample scripts are available in `src/scripts.example/`:
- `setup-environment.sh`: Development/Production environment setup (accepts: development, production)
- `install-packages.sh`: Install multiple packages (accepts: space-separated package names)
- `configure-cloudwatch.sh`: Configure CloudWatch monitoring (accepts: basic, detailed)
- `run-command.sh`: Execute arbitrary commands (with safety checks)
- `simple-health-check.sh`: Basic system health check (no arguments needed)
- `install-docker.sh`: Install Docker CE (no arguments needed)

## Build and Deploy

```bash
# Build
yarn build

# Test
yarn test

# Deploy (from CDK project)
cd ../../
yarn deploy
```

## Architecture

```
src/
├── index.ts                # Lambda function entry point
├── services/              # Business logic
│   ├── ec2-tag-fetcher.ts
│   ├── ssm-command-executor.ts
│   └── ec2-tag-automation-service.ts
├── utils/                 # Utilities
│   ├── tag-script-mapping.ts
│   └── script-auto-loader.ts
├── scripts/               # Shell scripts to execute (auto-loaded)
└── scripts.example/       # Sample scripts
```

## Adding New Scripts

1. Create a new `.sh` file in `src/scripts/`
2. Build: `yarn build`
3. Deploy: `yarn deploy`

That's it! No configuration needed - just place the file and it works.