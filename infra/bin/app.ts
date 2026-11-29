import { App } from "aws-cdk-lib";
import { domain, stages } from "../lib/config";
import { WeddingStage } from "../lib/wedding-stage";

const app = new App();

const account = process.env.CDK_DEFAULT_ACCOUNT;

new WeddingStage(app, "Dev", { domain, stage: stages.dev, env: { account } });
new WeddingStage(app, "Prod", { domain, stage: stages.prod, env: { account } });

app.synth();
