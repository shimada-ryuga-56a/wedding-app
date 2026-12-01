import { Stack, type StackProps } from "aws-cdk-lib";
import {
  HostedZone,
  type IHostedZone,
  NsRecord,
  PublicHostedZone,
} from "aws-cdk-lib/aws-route53";
import type { Construct } from "constructs";
import type { DomainConfig, StageConfig } from "./config";

export type DnsStackProps = StackProps & {
  domain: DomainConfig;
  stage: StageConfig;
};

export class DnsStack extends Stack {
  readonly zone: IHostedZone;

  constructor(scope: Construct, id: string, props: DnsStackProps) {
    super(scope, id, props);

    const parentZone = HostedZone.fromHostedZoneAttributes(this, "ParentZone", {
      hostedZoneId: props.domain.hostedZoneId,
      zoneName: props.domain.name,
    });

    if (props.stage.subdomain) {
      const childZone = new PublicHostedZone(this, "ChildZone", {
        zoneName: props.stage.subdomain + "." + props.domain.name,
      });
      this.zone = childZone;

      new NsRecord(this, "ChildNsRecord", {
        zone: parentZone,
        recordName: props.stage.subdomain + "." + props.domain.name,
        values: childZone.hostedZoneNameServers!,
      });
    } else {
      this.zone = parentZone;
    }
  }
}
