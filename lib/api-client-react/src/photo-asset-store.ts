export type PhotoAssetStore = {
  save(key: string, blob: Blob): Promise<void>;
  resolveUrl(key: string): Promise<string | null>;
};

type PersistPhotoAssetInput = {
  assetStore: PhotoAssetStore;
  key: string;
  blob: Blob;
  inlineUrl: string;
};

type StoredPhotoLike = {
  url: string;
  storageKey?: string | null;
};

const DATABASE_NAME = "apiary-os-photo-assets";
const STORE_NAME = "photos";
const objectUrlCache = new Map<string, string>();

function canUseIndexedDb() {
  return typeof indexedDB !== "undefined";
}

function canCreateObjectUrl() {
  return typeof URL !== "undefined" && typeof URL.createObjectURL === "function";
}

function openAssetDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Die Foto-Datenbank konnte nicht geöffnet werden."));
  });
}

function runRequest<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Die Foto-Anfrage ist fehlgeschlagen."));
  });
}

async function withStore<T>(
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => Promise<T>,
): Promise<T> {
  const database = await openAssetDatabase();

  try {
    const transaction = database.transaction(STORE_NAME, mode);
    const store = transaction.objectStore(STORE_NAME);
    return await action(store);
  } finally {
    database.close();
  }
}

export function createPhotoAssetKey(photoId: number, filename: string) {
  const normalizedFilename = filename
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalizedFilename ? `photo-${photoId}-${normalizedFilename}` : `photo-${photoId}`;
}

export async function persistPhotoAsset({
  assetStore,
  key,
  blob,
  inlineUrl,
}: PersistPhotoAssetInput): Promise<{ storageKey: string | null; url: string }> {
  try {
    await assetStore.save(key, blob);
    return {
      storageKey: key,
      url: "",
    };
  } catch {
    return {
      storageKey: null,
      url: inlineUrl,
    };
  }
}

export async function hydratePhotoUrls<T extends StoredPhotoLike>(
  assetStore: PhotoAssetStore,
  photos: T[],
): Promise<T[]> {
  return Promise.all(
    photos.map(async (photo) => {
      if (!photo.storageKey) {
        return photo;
      }

      const resolvedUrl = await assetStore.resolveUrl(photo.storageKey);
      if (!resolvedUrl) {
        return photo;
      }

      return {
        ...photo,
        url: resolvedUrl,
      };
    }),
  );
}

export const browserPhotoAssetStore: PhotoAssetStore = {
  async save(key, blob) {
    if (!canUseIndexedDb()) {
      throw new Error("indexedDB is not available");
    }

    await withStore("readwrite", async (store) => {
      await runRequest(store.put(blob, key));
    });
  },
  async resolveUrl(key) {
    const cached = objectUrlCache.get(key);
    if (cached) {
      return cached;
    }

    if (!canUseIndexedDb() || !canCreateObjectUrl()) {
      return null;
    }

    const blob = await withStore("readonly", async (store) => {
      const result = await runRequest(store.get(key));
      return result instanceof Blob ? result : null;
    });

    if (!blob) {
      return null;
    }

    const url = URL.createObjectURL(blob);
    objectUrlCache.set(key, url);
    return url;
  },
};

export const preferredPhotoAssetStore = browserPhotoAssetStore;
