export type RuleId =
  | "halfToFullSpace"
  | "fullToHalfSpace"
  | "removeSpace"
  | "fullToHalfAlnum";

export interface RenameRule {
  id: RuleId;
  label: string;
}

// 表示順 = 適用順（この順番で上から適用する）
export const RENAME_RULES: RenameRule[] = [
  { id: "halfToFullSpace", label: "半角スペース → 全角スペース" },
  { id: "fullToHalfSpace", label: "全角スペース → 半角スペース" },
  { id: "removeSpace", label: "スペースを削除" },
  { id: "fullToHalfAlnum", label: "全角英数字 → 半角英数字" },
];

/**
 * ファイル名を「本体部分」と「拡張子部分（最後のドット以降）」に分割する。
 * 先頭がドットのみ（隠しファイル等）の場合は拡張子なし扱いにする。
 */
export function splitExtension(filename: string): {
  base: string;
  ext: string;
} {
  const dotIndex = filename.lastIndexOf(".");
  if (dotIndex <= 0) {
    return { base: filename, ext: "" };
  }
  return { base: filename.slice(0, dotIndex), ext: filename.slice(dotIndex) };
}

function applyRule(base: string, rule: RuleId): string {
  switch (rule) {
    case "halfToFullSpace":
      return base.replace(/ /g, "　");
    case "fullToHalfSpace":
      return base.replace(/　/g, " ");
    case "removeSpace":
      return base.replace(/[ 　]/g, "");
    case "fullToHalfAlnum":
      return base.replace(/[Ａ-Ｚａ-ｚ０-９]/g, (char) =>
        String.fromCharCode(char.charCodeAt(0) - 0xfee0)
      );
  }
}

/**
 * 選択された変換ルールを、拡張子を除くファイル名本体に対して
 * RENAME_RULES に定義された順番で適用する。
 */
export function convertFileName(
  filename: string,
  selectedRules: RuleId[]
): string {
  const { base, ext } = splitExtension(filename);
  let result = base;
  for (const rule of RENAME_RULES) {
    if (selectedRules.includes(rule.id)) {
      result = applyRule(result, rule.id);
    }
  }
  return result + ext;
}

/** 拡張子直前に "(n)" を挿入する */
function withSuffix(filename: string, n: number): string {
  const { base, ext } = splitExtension(filename);
  return `${base}(${n})${ext}`;
}

/**
 * 変換後のファイル名一覧を受け取り、重複するものに連番を付与して
 * すべて一意な名前になるよう解決する。最初に出現したものはそのまま、
 * 2件目以降に (1), (2)... を付与する。
 */
export function resolveDuplicateNames(names: string[]): string[] {
  const used = new Set<string>();
  const nextSuffix = new Map<string, number>();
  const result: string[] = [];

  for (const name of names) {
    if (!used.has(name)) {
      used.add(name);
      result.push(name);
      continue;
    }

    let n = nextSuffix.get(name) ?? 1;
    let candidate = withSuffix(name, n);
    while (used.has(candidate)) {
      n += 1;
      candidate = withSuffix(name, n);
    }
    nextSuffix.set(name, n + 1);
    used.add(candidate);
    result.push(candidate);
  }

  return result;
}

/** 変換後の名前が2件以上重複しているものを判定する集合を返す */
export function findDuplicateNames(names: string[]): Set<string> {
  const counts = new Map<string, number>();
  for (const name of names) {
    counts.set(name, (counts.get(name) ?? 0) + 1);
  }
  const duplicates = new Set<string>();
  for (const [name, count] of counts) {
    if (count > 1) duplicates.add(name);
  }
  return duplicates;
}
