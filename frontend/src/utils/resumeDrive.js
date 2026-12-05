export const DEFAULT_RESUME_FILENAME = 'Vishal_Resume.pdf';

const DRIVE_FILE_ID_PATTERN = /^[a-zA-Z0-9_-]{10,80}$/;

/**
 * Extracts a Google Drive file ID from common Drive sharing, preview, open, or uc URLs.
 */
export function extractGoogleDriveFileId(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) return null;

  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase();
  if (host !== 'drive.google.com' && host !== 'docs.google.com') {
    return null;
  }

  const pathMatch = parsed.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (pathMatch && DRIVE_FILE_ID_PATTERN.test(pathMatch[1])) {
    return pathMatch[1];
  }

  const idParam = parsed.searchParams.get('id');
  if (idParam && DRIVE_FILE_ID_PATTERN.test(idParam)) {
    return idParam;
  }

  return null;
}

/**
 * Resolves preview, direct download, and external open-in-tab URLs from a single resume source URL.
 */
export function resolveResumeSources(rawUrl) {
  const input = String(rawUrl || '').trim();
  if (!input) {
    return {
      isValid: false,
      isGoogleDrive: false,
      fileId: null,
      previewUrl: '',
      downloadUrl: '',
      externalUrl: '',
      errorReason: 'Resume source URL is missing or empty.',
    };
  }

  const driveFileId = extractGoogleDriveFileId(input);
  if (driveFileId) {
    return {
      isValid: true,
      isGoogleDrive: true,
      fileId: driveFileId,
      previewUrl: `https://drive.google.com/file/d/${driveFileId}/preview`,
      downloadUrl: `https://drive.google.com/uc?export=download&id=${driveFileId}`,
      externalUrl: `https://drive.google.com/file/d/${driveFileId}/view?usp=sharing`,
      errorReason: null,
    };
  }

  // Reject malformed Drive URLs (on Google Drive host without a parseable file ID)
  try {
    const parsed = new URL(input, 'https://localhost');
    const host = parsed.hostname.toLowerCase();
    if (host.includes('drive.google.com') || host.includes('docs.google.com')) {
      return {
        isValid: false,
        isGoogleDrive: true,
        fileId: null,
        previewUrl: '',
        downloadUrl: '',
        externalUrl: '',
        errorReason: 'Google Drive link is invalid or incomplete.',
      };
    }

    if (
      parsed.protocol !== 'https:' &&
      parsed.protocol !== 'http:' &&
      !input.startsWith('/')
    ) {
      return {
        isValid: false,
        isGoogleDrive: false,
        fileId: null,
        previewUrl: '',
        downloadUrl: '',
        externalUrl: '',
        errorReason: 'Unsupported resume URL protocol.',
      };
    }
  } catch {
    return {
      isValid: false,
      isGoogleDrive: false,
      fileId: null,
      previewUrl: '',
      downloadUrl: '',
      externalUrl: '',
      errorReason: 'Resume URL format is invalid.',
    };
  }

  return {
    isValid: true,
    isGoogleDrive: false,
    fileId: null,
    previewUrl: input,
    downloadUrl: input,
    externalUrl: input,
    errorReason: null,
  };
}
