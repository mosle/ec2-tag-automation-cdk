import * as cdk from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import { NodejsFunction } from "aws-cdk-lib/aws-lambda-nodejs";
import * as events from "aws-cdk-lib/aws-events";
import * as targets from "aws-cdk-lib/aws-events-targets";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";
import * as path from "path";

export class InfraStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const lambdaRole = new iam.Role(this, "EC2TagAutomationLambdaRole", {
      assumedBy: new iam.ServicePrincipal("lambda.amazonaws.com"),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName(
          "service-role/AWSLambdaBasicExecutionRole"
        ),
      ],
      inlinePolicies: {
        EC2TagAutomationPolicy: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              actions: ["ec2:DescribeTags", "ec2:DescribeInstances"],
              resources: ["*"],
            }),
            new iam.PolicyStatement({
              actions: ["ssm:SendCommand"],
              resources: [
                `arn:aws:ssm:${this.region}::document/AWS-RunShellScript`,
                `arn:aws:ec2:${this.region}:${this.account}:instance/*`,
              ],
            }),
            new iam.PolicyStatement({
              actions: ["ssm:GetCommandInvocation"],
              resources: ["*"],
            }),
          ],
        }),
      },
    });

    const ec2TagAutomationLambda = new NodejsFunction(
      this,
      "EC2TagAutomationLambda",
      {
        runtime: lambda.Runtime.NODEJS_22_X,
        entry: path.join(__dirname, "../../packages/lambda/src/index.ts"),
        handler: "handler",
        role: lambdaRole,
        timeout: cdk.Duration.minutes(5),
        memorySize: 256,
        environment: {
          AWS_NODEJS_CONNECTION_REUSE_ENABLED: "1",
        },
        bundling: {
          externalModules: ['@aws-sdk/*'],
          nodeModules: ['@aws-sdk/client-ec2', '@aws-sdk/client-ssm'],
          commandHooks: {
            beforeBundling(inputDir: string, outputDir: string): string[] {
              return [];
            },
            afterBundling(inputDir: string, outputDir: string): string[] {
              return [
                `cp -r ${inputDir}/packages/lambda/src/scripts ${outputDir}/scripts || mkdir ${outputDir}/scripts`
              ];
            },
            beforeInstall() {
              return [];
            },
          },
        },
      }
    );

    const ec2StateChangeRule = new events.Rule(this, "EC2StateChangeRule", {
      eventPattern: {
        source: ["aws.ec2"],
        detailType: ["EC2 Instance State-change Notification"],
        detail: {
          state: ["running"],
        },
      },
    });

    ec2StateChangeRule.addTarget(
      new targets.LambdaFunction(ec2TagAutomationLambda)
    );
  }
}
