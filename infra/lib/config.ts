export type DomainConfig = {
  name: string;
  hostedZoneId: string;
};

// TODO(you): 1つの環境（dev / prod）を組み立てるのに必要な値の型を書く
// ヒント: dev と prod で「違うもの」だけを持たせる。親ゾーンのように両方で同じ値は DomainConfig にある。
//         この型と DomainConfig から、その環境のドメイン名と「ゾーンを作るかどうか」が決まるようにする
// 書き方の例:
//   type Todo = { title: string };                       // 必須の文字列
//   type Todo = { title: string; done: boolean };        // 項目を2つ持つ
//   type Todo = { title: string; dueDate?: string };     // 省略できる項目（書かなければ undefined）
//   type Todo = { assignee: string | undefined };        // 項目は必須で、値として undefined も入れられる
//   type Todo = { priority: "high" | "low" };            // 決まった文字列のどれか
//   type Todo = { tags: string[] };                      // 文字列の配列
export type StageConfig = { subdomain: string | undefined };

// 仮の値。ドメインを買ったら本物に差し替える
export const domain: DomainConfig = {
  name: "example.com",
  hostedZoneId: "Z0000000000000000000",
};

// 書き方の例（上の Todo の型に合わせた値）:
//   { title: "買い物" }
//   { title: "買い物", done: false }
//   { title: "買い物" }                         // dueDate?: string を省略した
//   { title: "買い物", dueDate: "2026-12-01" }
//   { assignee: undefined }                      // 必須の項目に undefined を入れた
//   { priority: "high" }
//   { tags: [] }
export const stages = {
  dev: {
    subdomain: "dev"
  },
  prod: {
    subdomain: undefined
  },
} satisfies Record<string, StageConfig>;
