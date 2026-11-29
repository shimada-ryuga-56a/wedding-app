import { Stack, type StackProps } from "aws-cdk-lib";
import type { Construct } from "constructs";
import type { DomainConfig, StageConfig } from "./config";

export type DnsStackProps = StackProps & {
  domain: DomainConfig;
  stage: StageConfig;
};

export class DnsStack extends Stack {
  constructor(scope: Construct, id: string, props: DnsStackProps) {
    super(scope, id, props);
  }
}
