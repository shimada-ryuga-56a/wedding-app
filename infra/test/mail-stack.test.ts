import { Template } from "aws-cdk-lib/assertions";
import { describe, expect, it } from "vitest";
import type { DomainConfig, StageConfig } from "../lib/config";
import { DnsStack } from "../lib/dns-stack";
import { MailStack } from "../lib/mail-stack";
import { WeddingStage } from "../lib/wedding-stage";
import { testApp } from "./test-app";

const domain: DomainConfig = {
  name: "example.com",
  hostedZoneId: "ZTESTPARENTZONE",
};

function synthMail(
  id: string,
  stage: StageConfig,
): { template: Template; zoneId: unknown } {
  const weddingStage = new WeddingStage(testApp(), id, { domain, stage });
  const [dns] = weddingStage.node.children.filter(
    (child): child is DnsStack => child instanceof DnsStack,
  );
  const [mail] = weddingStage.node.children.filter(
    (child): child is MailStack => child instanceof MailStack,
  );

  const template = Template.fromStack(mail);
  // DnsStack が選んだゾーンの ID を、MailStack のテンプレートでの書き方で受け取る
  const zoneId = mail.resolve(dns.zone.hostedZoneId);
  return { template, zoneId };
}

describe.each([
  { id: "Dev", stage: { subdomain: "dev" }, zoneName: "dev.example.com" },
  { id: "Prod", stage: { subdomain: undefined }, zoneName: "example.com" },
])("$id の MailStack", ({ id, stage, zoneName }) => {
  const { template, zoneId } = synthMail(id, stage);

  it(`SES の ID を ${zoneName} で1つだけ作る`, () => {
    template.resourceCountIs("AWS::SES::EmailIdentity", 1);
    template.hasResourceProperties("AWS::SES::EmailIdentity", {
      EmailIdentity: zoneName,
    });
  });

  it("DKIM の CNAME を3つ、DnsStack が選んだゾーンに置く", () => {
    template.resourcePropertiesCountIs(
      "AWS::Route53::RecordSet",
      { Type: "CNAME", HostedZoneId: zoneId },
      3,
    );
  });

  it(`MAIL FROM ドメインを bounce.${zoneName} にし、MX が確かめられないときは戻して送る`, () => {
    template.hasResourceProperties("AWS::SES::EmailIdentity", {
      MailFromAttributes: {
        MailFromDomain: `bounce.${zoneName}`,
        BehaviorOnMxFailure: "USE_DEFAULT_VALUE",
      },
    });
  });

  it(`bounce.${zoneName} の MX で、バウンスを東京の SES に届ける`, () => {
    template.hasResourceProperties("AWS::Route53::RecordSet", {
      Type: "MX",
      Name: `bounce.${zoneName}.`,
      ResourceRecords: ["10 feedback-smtp.ap-northeast-1.amazonses.com"],
      HostedZoneId: zoneId,
    });
  });

  it(`bounce.${zoneName} に SPF の TXT を置く`, () => {
    template.hasResourceProperties("AWS::Route53::RecordSet", {
      Type: "TXT",
      Name: `bounce.${zoneName}.`,
      ResourceRecords: ['"v=spf1 include:amazonses.com ~all"'],
      HostedZoneId: zoneId,
    });
  });

  it(`_dmarc.${zoneName} に p=none の DMARC を置く`, () => {
    template.hasResourceProperties("AWS::Route53::RecordSet", {
      Type: "TXT",
      Name: `_dmarc.${zoneName}.`,
      ResourceRecords: ['"v=DMARC1; p=none"'],
      HostedZoneId: zoneId,
    });
  });

  it("DMARC にレポートの送り先（rua=）を書かない", () => {
    const dmarc = Object.values(
      template.findResources("AWS::Route53::RecordSet", {
        Properties: { Type: "TXT", Name: `_dmarc.${zoneName}.` },
      }),
    );

    expect(dmarc).toHaveLength(1);
    expect(dmarc[0].Properties.ResourceRecords[0]).not.toContain("rua=");
  });
});
