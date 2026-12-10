import { projectId } from '../../utils/supabase/info';

export const MAX_IMAGE_MB = 10;
export const MAX_VIDEO_MB = 50;

/**
 * Uploads a photo or video for the admin. Must send the admin's own login token:
 * the server only accepts uploads from admins.
 */
export async function uploadMedia(file: File, accessToken: string, type = 'product'): Promise<string> {
  const isVideo = file.type.startsWith('video/');
  const limitMb = isVideo ? MAX_VIDEO_MB : MAX_IMAGE_MB;
  if (file.size > limitMb * 1024 * 1024) {
    throw new Error(`${file.name} is larger than ${limitMb}MB`);
  }

  const body = new FormData();
  body.append('file', file);
  body.append('type', type);

  const response = await fetch(
    `https://${projectId}.supabase.co/functions/v1/make-server-afd25991/upload-image`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body,
    }
  );
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.url) {
    throw new Error(data.error || `Upload failed (${response.status})`);
  }
  return data.url as string;
}
