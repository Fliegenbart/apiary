import assert from "node:assert/strict";
import test from "node:test";
import {
  browserPhotoAssetStore,
  hydratePhotoUrls,
  persistPhotoAsset,
  preferredPhotoAssetStore,
  type PhotoAssetStore,
} from "./photo-asset-store";

function createStore(overrides: Partial<PhotoAssetStore> = {}): PhotoAssetStore {
  return {
    save: async () => {},
    resolveUrl: async () => null,
    ...overrides,
  };
}

test("persistPhotoAsset stores photo data outside the JSON state when asset storage works", async () => {
  const stored: Array<{ key: string; size: number }> = [];
  const result = await persistPhotoAsset({
    assetStore: createStore({
      save: async (key, blob) => {
        stored.push({ key, size: blob.size });
      },
    }),
    key: "photo-17",
    blob: new Blob(["test-image"], { type: "image/jpeg" }),
    inlineUrl: "data:image/jpeg;base64,AAAA",
  });

  assert.deepEqual(stored, [{ key: "photo-17", size: 10 }]);
  assert.equal(result.storageKey, "photo-17");
  assert.equal(result.url, "");
});

test("persistPhotoAsset falls back to the inline URL when asset storage fails", async () => {
  const result = await persistPhotoAsset({
    assetStore: createStore({
      save: async () => {
        throw new Error("quota reached");
      },
    }),
    key: "photo-18",
    blob: new Blob(["test-image"], { type: "image/jpeg" }),
    inlineUrl: "data:image/jpeg;base64,BBBB",
  });

  assert.equal(result.storageKey, null);
  assert.equal(result.url, "data:image/jpeg;base64,BBBB");
});

test("hydratePhotoUrls resolves stored photo files and keeps existing URLs as fallback", async () => {
  const photos = [
    { id: 1, url: "", storageKey: "stored-photo" },
    { id: 2, url: "data:image/jpeg;base64,CCCC", storageKey: null },
    { id: 3, url: "data:image/jpeg;base64,DDDD", storageKey: "missing-photo" },
  ];

  const hydrated = await hydratePhotoUrls(
    createStore({
      resolveUrl: async (key) => (key === "stored-photo" ? "blob:http://local/photo-1" : null),
    }),
    photos,
  );

  assert.equal(hydrated[0]?.url, "blob:http://local/photo-1");
  assert.equal(hydrated[1]?.url, "data:image/jpeg;base64,CCCC");
  assert.equal(hydrated[2]?.url, "data:image/jpeg;base64,DDDD");
});

test("preferredPhotoAssetStore uses the browser-backed implementation", () => {
  assert.equal(preferredPhotoAssetStore, browserPhotoAssetStore);
});
