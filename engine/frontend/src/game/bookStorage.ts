import sdk, { configure } from '@66rpg/lumimaker-sdk';

let values: Record<string, string> = Object.create(null);
let writable = false;
let pending = false;
let writing = false;
let retry: number | undefined;

export async function openBookStorage(book: string): Promise<void> {
  configure({ namespace: book });
  await sdk.ready();
  const info = await sdk.getSaveInfo();
  const bytes = await sdk.readSave();
  if (!bytes && info.exists) throw new Error('Save could not be downloaded');
  if (bytes) {
    const record = JSON.parse(new TextDecoder().decode(bytes));
    if (record?.format !== 1 || !record.values || Array.isArray(record.values)
      || typeof record.values !== 'object' || !Object.values(record.values).every(v => typeof v === 'string')) {
      throw new Error('Unrecognized save');
    }
    values = Object.assign(Object.create(null), record.values);
  }
  writable = true;
}

async function flush(): Promise<void> {
  if (writing || !writable || retry !== undefined) return;
  writing = true;
  try {
    while (pending) {
      pending = false;
      await sdk.writeSave(JSON.stringify({ format: 1, values }));
    }
  } catch (error) {
    pending = true;
    console.warn('Game save pending', error);
    window.dispatchEvent(new Event('book-save-pending'));
    retry = window.setTimeout(() => { retry = undefined; void flush(); }, 5000);
  } finally {
    writing = false;
  }
}

function changed(): void {
  pending = true;
  void flush();
}

export const bookStorage = {
  getItem(key: string): string | null { return values[key] ?? null; },
  setItem(key: string, value: string): void {
    if (values[key] === value) return;
    values[key] = value;
    changed();
  },
  removeItem(key: string): void {
    if (!(key in values)) return;
    delete values[key];
    changed();
  },
};
