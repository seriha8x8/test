"use client";

export interface PreviewItem {
  id: string;
  originalName: string;
  convertedName: string;
  isDuplicate: boolean;
}

interface PreviewTableProps {
  items: PreviewItem[];
  onRemove: (id: string) => void;
}

export default function PreviewTable({ items, onRemove }: PreviewTableProps) {
  if (items.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        ファイルをアップロードするとプレビューが表示されます。
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
      <table className="w-full min-w-[480px] text-left text-sm">
        <thead className="bg-zinc-100 dark:bg-zinc-900">
          <tr>
            <th className="px-4 py-2 font-medium text-zinc-600 dark:text-zinc-400">
              変換前のファイル名
            </th>
            <th className="px-4 py-2 font-medium text-zinc-600 dark:text-zinc-400">
              変換後のファイル名
            </th>
            <th className="px-4 py-2" />
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr
              key={item.id}
              className="border-t border-zinc-200 dark:border-zinc-800"
            >
              <td className="px-4 py-2 text-zinc-700 dark:text-zinc-300">
                {item.originalName}
              </td>
              <td
                className={
                  item.isDuplicate
                    ? "px-4 py-2 font-bold text-red-600 dark:text-red-400"
                    : "px-4 py-2 text-zinc-700 dark:text-zinc-300"
                }
              >
                {item.convertedName}
              </td>
              <td className="px-4 py-2 text-right">
                <button
                  type="button"
                  onClick={() => onRemove(item.id)}
                  className="text-xs text-zinc-400 hover:text-red-500"
                  aria-label={`${item.originalName} を削除`}
                >
                  削除
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
