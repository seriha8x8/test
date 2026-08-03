"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import FileUploader from "@/components/FileUploader";
import RuleSelector from "@/components/RuleSelector";
import PreviewTable from "@/components/PreviewTable";
import {
  convertFileName,
  findDuplicateNames,
  resolveDuplicateNames,
  RuleId,
} from "@/lib/rename";
import { downloadFilesAsZip } from "@/lib/zip";

const MAX_FILES = 10;

interface FileEntry {
  id: string;
  file: File;
}

export default function Home() {
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [selectedRules, setSelectedRules] = useState<RuleId[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showDuplicateToast, setShowDuplicateToast] = useState(false);

  const previewItems = useMemo(() => {
    const converted = entries.map((entry) => ({
      id: entry.id,
      originalName: entry.file.name,
      convertedName: convertFileName(entry.file.name, selectedRules),
    }));
    const duplicateNames = findDuplicateNames(
      converted.map((item) => item.convertedName)
    );
    return converted.map((item) => ({
      ...item,
      isDuplicate: duplicateNames.has(item.convertedName),
    }));
  }, [entries, selectedRules]);

  const duplicateCount = useMemo(
    () => previewItems.filter((item) => item.isDuplicate).length,
    [previewItems]
  );

  const prevDuplicateCountRef = useRef(0);
  useEffect(() => {
    if (duplicateCount > prevDuplicateCountRef.current) {
      setShowDuplicateToast(true);
      const timer = setTimeout(() => setShowDuplicateToast(false), 4000);
      prevDuplicateCountRef.current = duplicateCount;
      return () => clearTimeout(timer);
    }
    prevDuplicateCountRef.current = duplicateCount;
  }, [duplicateCount]);

  const handleFilesAdded = (files: File[]) => {
    setErrorMessage(null);
    setEntries((prev) => [
      ...prev,
      ...files.map((file) => ({ id: crypto.randomUUID(), file })),
    ]);
  };

  const handleRemove = (id: string) => {
    setEntries((prev) => prev.filter((entry) => entry.id !== id));
  };

  const handleClearAll = () => {
    setEntries([]);
    setErrorMessage(null);
  };

  const handleDownload = async () => {
    if (entries.length === 0) return;
    setIsDownloading(true);
    try {
      const convertedNames = previewItems.map((item) => item.convertedName);
      const resolvedNames = resolveDuplicateNames(convertedNames);
      const zipEntries = entries.map((entry, index) => ({
        file: entry.file,
        name: resolvedNames[index],
      }));
      await downloadFilesAsZip(zipEntries);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex flex-1 justify-center px-4 py-10 sm:px-8">
      <main className="flex w-full max-w-3xl flex-col gap-6">
        <header>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            ファイル名一括変換ツール
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            ファイル名の表記ゆれ（スペース・英数字の全角/半角）を一括変換してZIPでダウンロードできます。
            ファイルはサーバーに送信されません。
          </p>
        </header>

        <FileUploader
          currentCount={entries.length}
          maxCount={MAX_FILES}
          onFilesAdded={handleFilesAdded}
          onError={setErrorMessage}
        />

        {errorMessage && (
          <p className="rounded-md bg-red-50 px-4 py-2 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
            {errorMessage}
          </p>
        )}

        <RuleSelector selectedRules={selectedRules} onChange={setSelectedRules} />

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
              プレビュー
            </h2>
            {entries.length > 0 && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs text-zinc-400 hover:text-red-500"
              >
                すべて削除
              </button>
            )}
          </div>
          <PreviewTable items={previewItems} onRemove={handleRemove} />
        </section>

        <button
          type="button"
          onClick={handleDownload}
          disabled={entries.length === 0 || isDownloading}
          className="self-start rounded-md bg-blue-600 px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-zinc-300 dark:disabled:bg-zinc-700"
        >
          {isDownloading ? "ZIPを作成中..." : "ダウンロード"}
        </button>
      </main>

      {showDuplicateToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 rounded-md bg-zinc-900 px-4 py-3 text-sm text-white shadow-lg dark:bg-zinc-100 dark:text-zinc-900">
          <span>
            変換後のファイル名が重複しています。ダウンロード時に自動で連番が付与されます。
          </span>
          <button
            type="button"
            onClick={() => setShowDuplicateToast(false)}
            className="text-white/70 hover:text-white dark:text-zinc-500 dark:hover:text-zinc-900"
            aria-label="閉じる"
          >
            ✕
          </button>
        </div>
      )}
    </div>
  );
}
