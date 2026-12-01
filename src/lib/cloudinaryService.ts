import { dataService } from './dataService';

export interface CloudinaryUploadResult {
  secure_url: string;
  optimized_url: string;
  public_id: string;
  resource_type: string;
  format: string;
  bytes: number;
}

export interface SmartUploadResult {
  url: string;
  provider: 'cloudinary' | 'local';
  public_id?: string;
}

export function getCloudinaryConfig() {
  const cfg = dataService.getPlatformConfig();
  return {
    cloudName: (cfg.cloudinary_cloud_name || '').trim(),
    uploadPreset: (cfg.cloudinary_upload_preset || '').trim(),
    folder: (cfg.cloudinary_folder || 'gulabi-patrika').trim(),
  };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  return Boolean(cloudName && uploadPreset);
}

export function optimizeCloudinaryUrl(url: string, transforms = 'f_auto,q_auto'): string {
  if (!url || !url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  if (url.includes('/image/upload/f_auto') || url.includes('/image/upload/q_auto')) {
    return url;
  }
  return url.replace('/image/upload/', `/image/upload/${transforms}/`);
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export function uploadToCloudinary(
  file: File,
  options?: {
    folder?: string;
    resourceType?: 'image' | 'video' | 'raw' | 'auto';
    onProgress?: (pct: number) => void;
  },
): Promise<CloudinaryUploadResult> {
  const { cloudName, uploadPreset, folder: defaultFolder } = getCloudinaryConfig();
  if (!cloudName || !uploadPreset) {
    return Promise.reject(
      new Error('Cloudinary is not configured. Add Cloud Name and Unsigned Upload Preset in Master Admin Settings.'),
    );
  }

  const resourceType = options?.resourceType || 'auto';
  const targetFolder = options?.folder || defaultFolder || 'gulabi-patrika';
  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/${resourceType}/upload`;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint);

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && options?.onProgress) {
        options.onProgress(Math.round((ev.loaded / ev.total) * 100));
      }
    };

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && json.secure_url) {
          const optimized =
            json.resource_type === 'image'
              ? optimizeCloudinaryUrl(json.secure_url)
              : json.secure_url;
          resolve({
            secure_url: json.secure_url,
            optimized_url: optimized,
            public_id: json.public_id || '',
            resource_type: json.resource_type || resourceType,
            format: json.format || '',
            bytes: json.bytes || file.size,
          });
        } else {
          const msg = json?.error?.message || `Cloudinary upload failed (HTTP ${xhr.status})`;
          reject(new Error(msg));
        }
      } catch {
        reject(new Error(`Cloudinary upload failed (HTTP ${xhr.status})`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error while uploading to Cloudinary.'));

    const form = new FormData();
    form.append('file', file);
    form.append('upload_preset', uploadPreset);
    if (targetFolder) {
      form.append('folder', targetFolder);
    }

    xhr.send(form);
  });
}

export async function uploadMediaSmart(
  file: File,
  options?: {
    folder?: string;
    resourceType?: 'image' | 'video' | 'raw' | 'auto';
    onProgress?: (pct: number) => void;
  },
): Promise<SmartUploadResult> {
  if (isCloudinaryConfigured()) {
    const res = await uploadToCloudinary(file, options);
    return {
      url: res.optimized_url,
      provider: 'cloudinary',
      public_id: res.public_id,
    };
  }
  options?.onProgress?.(100);
  const dataUrl = await fileToDataUrl(file);
  return {
    url: dataUrl,
    provider: 'local',
  };
}

export async function testCloudinaryConnection(): Promise<{ ok: boolean; message: string }> {
  const { cloudName, uploadPreset } = getCloudinaryConfig();
  if (!cloudName || !uploadPreset) {
    return { ok: false, message: 'Enter both Cloud Name and Unsigned Upload Preset.' };
  }
  try {
    const form = new FormData();
    form.append('upload_preset', uploadPreset);
    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: 'POST', body: form },
    );
    const json = await res.json().catch(() => ({}));
    const errMsg: string = json?.error?.message || '';
    if (errMsg.toLowerCase().includes('missing required parameter - file')) {
      return { ok: true, message: `Cloudinary connected (${cloudName} · preset "${uploadPreset}")!` };
    }
    if (res.status === 404 || errMsg.toLowerCase().includes('unknown api key') || errMsg.toLowerCase().includes('cloud_name')) {
      return { ok: false, message: errMsg || `Cloud Name "${cloudName}" not found.` };
    }
    if (errMsg.toLowerCase().includes('preset')) {
      return { ok: false, message: errMsg };
    }
    return { ok: res.ok, message: errMsg || `Cloudinary responded HTTP ${res.status}` };
  } catch {
    return { ok: false, message: 'Network error reaching Cloudinary.' };
  }
}
