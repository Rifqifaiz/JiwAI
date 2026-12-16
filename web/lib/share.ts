"use client";
import { toBlob } from "html-to-image";

/**
 * Render elemen kartu ke PNG. Lebar target 1080px → kartu 9:16 menjadi 1080×1920.
 * html-to-image menyematkan font & SVG inline; tunggu font siap dulu.
 */
export async function renderPng(node: HTMLElement, targetWidth = 1080): Promise<Blob> {
  await document.fonts?.ready;
  const ratio = targetWidth / node.offsetWidth;
  const opts = {
    pixelRatio: ratio,
    cacheBust: true,
    width: node.offsetWidth,
    height: node.offsetHeight,
    style: { margin: "0", transform: "none" },
  };
  // render pertama kadang belum memuat font tersemat di Safari; render dua kali
  await toBlob(node, opts);
  const blob = await toBlob(node, opts);
  if (!blob) throw new Error("render gagal");
  return blob;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export type ShareOutcome = "shared" | "downloaded" | "cancelled";

/**
 * Bagikan PNG + tautan lewat Web Share API.
 * Fallback: unduh gambar + salin tautan ke clipboard.
 */
export async function shareImage(blob: Blob, filename: string, url: string, text: string): Promise<ShareOutcome> {
  const file = new File([blob], filename, { type: "image/png" });
  const data: ShareData = { files: [file], title: "JiwAI", text: `${text} ${url}` };
  if (typeof navigator.canShare === "function" && navigator.canShare(data)) {
    try {
      await navigator.share(data);
      return "shared";
    } catch (err) {
      if ((err as DOMException)?.name === "AbortError") return "cancelled";
    }
  }
  downloadBlob(blob, filename);
  try {
    await navigator.clipboard.writeText(url);
  } catch {
    /* clipboard tidak tersedia */
  }
  return "downloaded";
}
