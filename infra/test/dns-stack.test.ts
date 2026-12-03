import { App } from "aws-cdk-lib";
import { Match, Template } from "aws-cdk-lib/assertions";
import { describe, it } from "vitest";
import type { DomainConfig, StageConfig } from "../lib/config";
import { DnsStack } from "../lib/dns-stack";

const domain: DomainConfig = {
  name: "example.com",
  hostedZoneId: "ZTESTPARENTZONE",
};

function templateOf(stage: StageConfig): Template {
  const stack = new DnsStack(new App(), "Dns", { domain, stage });
  return Template.fromStack(stack);
}

describe("Dev の DnsStack", () => {
  const template = templateOf({ subdomain: "dev" });

  it("dev.example.com のホストゾーンを1つだけ作る（U-02）", () => {
    template.resourceCountIs("AWS::Route53::HostedZone", 1);
    template.hasResourceProperties("AWS::Route53::HostedZone", {
      Name: "dev.example.com.",
    });
  });

  it("親ゾーンに NS レコードを置き、dev のゾーンに委任する（U-04）", () => {
    const [devZoneLogicalId] = Object.keys(
      template.findResources("AWS::Route53::HostedZone"),
    );
    const devZoneNameServers = {
      "Fn::GetAtt": [devZoneLogicalId, "NameServers"],
    };

    template.hasResourceProperties("AWS::Route53::RecordSet", {
      HostedZoneId: domain.hostedZoneId,
      Name: "dev.example.com.",
      Type: "NS",
      ResourceRecords: devZoneNameServers,
    });
  });

  it("dev.example.com だけの証明書を、dev のゾーンで検証する（U-06）", () => {
    const [devZoneLogicalId] = Object.keys(
      template.findResources("AWS::Route53::HostedZone"),
    );

    template.resourceCountIs("AWS::CertificateManager::Certificate", 1);
    template.hasResourceProperties("AWS::CertificateManager::Certificate", {
      DomainName: "dev.example.com",
      SubjectAlternativeNames: Match.absent(),
      DomainValidationOptions: [
        {
          DomainName: "dev.example.com",
          HostedZoneId: { Ref: devZoneLogicalId },
        },
      ],
    });
  });
});

describe("Prod の DnsStack", () => {
  const template = templateOf({ subdomain: undefined });

  it("ホストゾーンを作らない（U-03）", () => {
    template.resourceCountIs("AWS::Route53::HostedZone", 0);
  });

  it("NS レコードを作らない（U-05）", () => {
    template.resourcePropertiesCountIs(
      "AWS::Route53::RecordSet",
      { Type: "NS" },
      0,
    );
  });

  it("example.com だけの証明書を、親ゾーンで検証する（U-07）", () => {
    template.resourceCountIs("AWS::CertificateManager::Certificate", 1);
    template.hasResourceProperties("AWS::CertificateManager::Certificate", {
      DomainName: "example.com",
      SubjectAlternativeNames: Match.absent(),
      DomainValidationOptions: [
        {
          DomainName: "example.com",
          HostedZoneId: domain.hostedZoneId,
        },
      ],
    });
  });
});
