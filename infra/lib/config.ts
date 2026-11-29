export type DomainConfig = {
  name: string;
  hostedZoneId: string;
};

export type StageConfig = { subdomain: string | undefined };

// 仮の値。ドメインを買ったら本物に差し替える
export const domain: DomainConfig = {
  name: "example.com",
  hostedZoneId: "Z0000000000000000000",
};

export const stages = {
  dev: {
    subdomain: "dev",
  },
  prod: {
    subdomain: undefined,
  },
} satisfies Record<string, StageConfig>;
