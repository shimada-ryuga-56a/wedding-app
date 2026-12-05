import { Stack, type StackProps } from "aws-cdk-lib";
import {
  Certificate,
  CertificateValidation,
  type ICertificate,
} from "aws-cdk-lib/aws-certificatemanager";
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
  readonly certificate: ICertificate;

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

    this.certificate = new Certificate(this, "Certificate", {
      domainName: this.zone.zoneName,
      validation: CertificateValidation.fromDns(this.zone),
    });
  }
}
