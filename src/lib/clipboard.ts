"use client";

// Copy to the clipboard that also works on plain http:// pages. Browsers only expose
// navigator.clipboard on secure pages (https or localhost); elsewhere we use the older
// "select + copy command" route so the Copy buttons still work.

/** Copy text. Returns whether it was copied. */
export async function copyText(text: string): Promise<boolean> {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      /* fall through to the old way */
    }
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; // 16px stops iOS zooming in
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

const toDataUrl = (b: Blob) =>
  new Promise<string>((res, rej) => {
    const f = new FileReader();
    f.onload = () => res(String(f.result));
    f.onerror = () => rej(f.error);
    f.readAsDataURL(b);
  });

/** Copy a picture so it can be pasted into chats. Returns whether it was copied. */
export async function copyImage(made: Promise<Blob>): Promise<boolean> {
  if (window.isSecureContext && typeof ClipboardItem !== "undefined" && navigator.clipboard?.write) {
    try {
      // The promise goes in synchronously: Safari only allows the write inside the tap.
      await navigator.clipboard.write([new ClipboardItem({ "image/png": made })]);
      return true;
    } catch {
      /* fall through */
    }
  }
  // Plain-http fallback: put the picture in an editable box, select it and run the copy command.
  try {
    const url = await toDataUrl(await made);
    const box = document.createElement("div");
    box.contentEditable = "true";
    box.style.cssText = "position:fixed;top:0;left:0;opacity:0;pointer-events:none";
    const img = document.createElement("img");
    img.src = url;
    box.appendChild(img);
    document.body.appendChild(box);
    await img.decode().catch(() => {});
    box.focus();
    const range = document.createRange();
    range.selectNodeContents(box);
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(range);
    const ok = document.execCommand("copy");
    sel?.removeAllRanges();
    box.remove();
    return ok;
  } catch {
    return false;
  }
}
