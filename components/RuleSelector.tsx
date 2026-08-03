"use client";

import { RENAME_RULES, RuleId } from "@/lib/rename";

interface RuleSelectorProps {
  selectedRules: RuleId[];
  onChange: (rules: RuleId[]) => void;
}

export default function RuleSelector({
  selectedRules,
  onChange,
}: RuleSelectorProps) {
  const toggleRule = (id: RuleId) => {
    if (selectedRules.includes(id)) {
      onChange(selectedRules.filter((r) => r !== id));
    } else {
      onChange([...selectedRules, id]);
    }
  };

  return (
    <fieldset className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <legend className="px-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
        変換ルール（複数選択可）
      </legend>
      <div className="mt-2 flex flex-col gap-2">
        {RENAME_RULES.map((rule) => (
          <label
            key={rule.id}
            className="flex items-center gap-2 text-sm text-zinc-800 dark:text-zinc-200"
          >
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-zinc-300 text-blue-600 focus:ring-blue-500"
              checked={selectedRules.includes(rule.id)}
              onChange={() => toggleRule(rule.id)}
            />
            {rule.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
