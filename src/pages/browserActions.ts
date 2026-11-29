/** Follows a link the way a click on it would. Used for mailto: links and downloads. */
export const followLink = (href: string, download?: string) => {
  const link = document.createElement('a');
  link.href = href;
  if (download) link.download = download;

  document.body.append(link);
  link.click();
  link.remove();
};

export const downloadText = (text: string, filename: string, type: string) => {
  const url = URL.createObjectURL(new Blob([text], { type }));
  followLink(url, filename);
  URL.revokeObjectURL(url);
};

/** Whether the text reached the clipboard. The browser refuses when the page is not allowed to copy. */
export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);

    return true;
  } catch {
    return false;
  }
};
