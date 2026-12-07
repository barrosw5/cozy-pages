/**
 * Saves text as a file on the person's device (the browser's download).
 *
 * @param name - The file name.
 * @param content - The text to write.
 * @param mime - The kind of file, for example `application/json`.
 */
export function downloadFile(
  name: string,
  content: string,
  mime: string,
): void {
  const url = URL.createObjectURL(
    new Blob([content], { type: `${mime};charset=utf-8` }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
