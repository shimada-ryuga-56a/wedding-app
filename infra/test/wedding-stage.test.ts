import { App } from "aws-cdk-lib";
import { describe, expect, it } from "vitest";
import type { DomainConfig, StageConfig } from "../lib/config";
import { DnsStack } from "../lib/dns-stack";
import { MailStack } from "../lib/mail-stack";
import { WeddingStage } from "../lib/wedding-stage";

const domain: DomainConfig = {
  name: "example.com",
  hostedZoneId: "ZTESTPARENTZONE",
};

function buildStage(id: string, stage: StageConfig): WeddingStage {
  return new WeddingStage(new App(), id, { domain, stage });
}

function dnsStacksOf(stage: WeddingStage): DnsStack[] {
  return stage.node.children.filter(
    (child): child is DnsStack => child instanceof DnsStack,
  );
}

function mailStacksOf(stage: WeddingStage): MailStack[] {
  return stage.node.children.filter(
    (child): child is MailStack => child instanceof MailStack,
  );
}

describe.each([
  { id: "Dev", stage: { subdomain: "dev" } },
  { id: "Prod", stage: { subdomain: undefined } },
])("$id の Stage", ({ id, stage }) => {
  it("DnsStack を us-east-1 に1つだけ持つ（U-01）", () => {
    const stacks = dnsStacksOf(buildStage(id, stage));

    expect(stacks).toHaveLength(1);
    expect(stacks[0].region).toBe("us-east-1");
  });

  it("MailStack を ap-northeast-1 に1つだけ持つ", () => {
    const stacks = mailStacksOf(buildStage(id, stage));

    expect(stacks).toHaveLength(1);
    expect(stacks[0].region).toBe("ap-northeast-1");
  });
});
