import { App } from "aws-cdk-lib";
import { describe, expect, it } from "vitest";
import type { DomainConfig, StageConfig } from "../lib/config";
import { DnsStack } from "../lib/dns-stack";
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

describe.each([
  { id: "Dev", stage: { subdomain: "dev" } },
  { id: "Prod", stage: { subdomain: undefined } },
])("$id の Stage", ({ id, stage }) => {
  it("DnsStack を us-east-1 に1つだけ持つ（U-01）", () => {
    const stacks = dnsStacksOf(buildStage(id, stage));

    expect(stacks).toHaveLength(1);
    expect(stacks[0].region).toBe("us-east-1");
  });
});
