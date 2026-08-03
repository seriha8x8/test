"use client";

import { useRef, useState } from "react";

interface FileUploaderProps {
  currentCount: number;
  maxCount: number;
  onFilesAdded: (files: File[]) => void;
  onError: (message: string) => void;
}

export default function FileUploader({
  currentCount,
  maxCount,
  onFilesAdded,
  onError,
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const newFiles = Array.from(fileList);

    if (currentCount + newFiles.length > maxCount) {
      onError(
        `一度にアップロードできるファイルは${maxCount}件までです。有料版は現在準備中です。`
      );
      return;
    }

    onFilesAdded(newFiles);
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setIsDragging(false);
        handleFiles(e.dataTransfer.files);
      }}
      onClick={() => inputRef.current?.click()}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed p-10 text-center transition-colors ${
        isDragging
          ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
          : "border-zinc-300 bg-zinc-50 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:bg-zinc-800"
      }`}
    >
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        ここにファイルをドラッグ＆ドロップ、またはクリックして選択
      </p>
      <p className="mt-1 text-xs text-zinc-400 dark:text-zinc-500">
        一度に{maxCount}ファイルまで（現在 {currentCount} 件選択中）
      </p>
      <input
        ref={inputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          handleFiles(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
