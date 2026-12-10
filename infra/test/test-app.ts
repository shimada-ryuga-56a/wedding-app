import { readFileSync } from "node:fs";
import { App } from "aws-cdk-lib";

// cdk synth と同じ feature flag で組み立てる
const { context } = JSON.parse(
  readFileSync(new URL("../cdk.json", import.meta.url), "utf8"),
) as { context: Record<string, unknown> };

export function testApp(): App {
  return new App({ context });
}
