import { Stage, type StageProps } from "aws-cdk-lib";
import type { Construct } from "constructs";
import type { DomainConfig, StageConfig } from "./config";
import { DnsStack } from "./dns-stack";
import { MailStack } from "./mail-stack";

export type WeddingStageProps = StageProps & {
  domain: DomainConfig;
  stage: StageConfig;
};

export class WeddingStage extends Stage {
  constructor(scope: Construct, id: string, props: WeddingStageProps) {
    super(scope, id, props);

    const dns = new DnsStack(this, "Dns", {
      // CloudFront に付ける証明書は us-east-1 にしか作れない
      env: { region: "us-east-1" },
      domain: props.domain,
      stage: props.stage,
    });

    new MailStack(this, "Mail", {
      env: { region: "ap-northeast-1" },
      zone: dns.zone,
    });
  }
}
