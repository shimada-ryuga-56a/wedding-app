import { Stack, type StackProps } from "aws-cdk-lib";
import type { IHostedZone } from "aws-cdk-lib/aws-route53";
import {
  EmailIdentity,
  Identity,
  MailFromBehaviorOnMxFailure,
} from "aws-cdk-lib/aws-ses";
import type { Construct } from "constructs";

export type MailStackProps = StackProps & {
  zone: IHostedZone;
};

export class MailStack extends Stack {
  constructor(scope: Construct, id: string, props: MailStackProps) {
    super(scope, id, props);

    new EmailIdentity(this, "EmailIdentity", {
      identity: Identity.publicHostedZone(props.zone),
      mailFromDomain: `bounce.${props.zone.zoneName}`,
      // 既定値と同じだが、グリルで選んだ扱いなので明示する
      mailFromBehaviorOnMxFailure: MailFromBehaviorOnMxFailure.USE_DEFAULT_VALUE,
    });
  }
}
