export type DomainConfig = {
  name: string;
  hostedZoneId: string;
};

export type StageConfig = { subdomain: string | undefined };

export const domain: DomainConfig = {
  name: "rf-bayside-wedding.com",
  hostedZoneId: "Z0689022KC3JKZM2C7F8",
};

export const stages = {
  dev: {
    subdomain: "dev",
  },
  prod: {
    subdomain: undefined,
  },
} satisfies Record<string, StageConfig>;
