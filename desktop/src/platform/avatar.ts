import { sniffImageType } from '@/features/account/imageBytes';
import { AVATAR_MAX_BYTES, type AvatarUpload } from '@/features/account/profile';

/**
 * Choosing a profile picture on the desktop (mobile: features/account/
 * avatarPicker.ts). The system file dialog opens; the picture is cropped to
 * its centred square, scaled down to 512 px and re-encoded as JPEG in the
 * webview, so a large photo never leaves the computer at full size and the
 * bucket's 2 MB limit is never the first "no". The upload is plain bytes,
 * checked to really be a JPEG — the same contract as the phone.
 */
export const AVATAR_SIZE = 512;
const QUALITY = 0.82;

export type AvatarPick =
  | { ok: true; upload: AvatarUpload; previewUrl: string }
  | { ok: false; cancelled: true }
  | { ok: false; cancelled: false; message: string };

function chooseFile(): Promise<File | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/png,image/jpeg,image/webp';
    input.onchange = () => resolve(input.files?.[0] ?? null);
    input.oncancel = () => resolve(null);
    input.click();
  });
}

/** Centred square, at most `size` px a side, as JPEG bytes. */
export async function squareJpeg(source: Blob, size = AVATAR_SIZE): Promise<Uint8Array> {
  const bmp = await createImageBitmap(source);
  try {
    const side = Math.min(bmp.width, bmp.height);
    const out = Math.max(1, Math.min(size, side));
    const canvas = document.createElement('canvas');
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2D canvas');
    ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, out, out);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', QUALITY));
    if (!blob) throw new Error('the picture could not be encoded');
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    bmp.close();
  }
}

export async function pickAvatar(): Promise<AvatarPick> {
  const file = await chooseFile();
  if (!file) return { ok: false, cancelled: true };
  try {
    const bytes = await squareJpeg(file);
    if (sniffImageType(bytes) !== 'image/jpeg') return { ok: false, cancelled: false, message: 'That picture could not be prepared. Try another one.' };
    if (bytes.byteLength > AVATAR_MAX_BYTES) return { ok: false, cancelled: false, message: 'That picture is still too large after shrinking. Try another one.' };
    const exact = bytes.slice().buffer;
    return {
      ok: true,
      previewUrl: URL.createObjectURL(new Blob([exact], { type: 'image/jpeg' })),
      upload: { body: exact, contentType: 'image/jpeg', byteLength: bytes.byteLength },
    };
  } catch (e) {
    console.warn('[account] could not prepare the picture', e);
    return { ok: false, cancelled: false, message: 'That picture could not be read. Choose a PNG, JPEG or WebP image.' };
  }
}
