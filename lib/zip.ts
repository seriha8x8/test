import JSZip from "jszip";

export interface ZipEntry {
  file: File;
  name: string;
}

/**
 * 指定されたファイルを、指定された名前でZIPにまとめてブラウザから
 * ダウンロードさせる。処理はすべてクライアントサイドで完結する。
 */
export async function downloadFilesAsZip(
  entries: ZipEntry[],
  zipFileName: string = "renamed_files.zip"
): Promise<void> {
  const zip = new JSZip();
  for (const { file, name } of entries) {
    zip.file(name, file);
  }

  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = zipFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } finally {
    URL.revokeObjectURL(url);
  }
}
