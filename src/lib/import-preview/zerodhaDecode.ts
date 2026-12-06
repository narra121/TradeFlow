// Adapted from JournalAWSSetup src/features/import/decode.ts at commit 3195a83 for the browser: TextDecoder instead of Buffer, CSV only
// (an XLSX file is refused with a message) and a 10 MB limit.
import { parseCsv, type Row } from './csv';
import { FileFormatError } from './xlsx';

export const TRADEBOOK_MAX_BYTES = 10 * 1024 * 1024;
export const FILE_TOO_LARGE = 'The file is larger than 10 MB. Download a shorter date range from Console.';

function decodeText(bytes: Uint8Array): string {
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes.subarray(2));
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes.subarray(2));
  // UTF-16LE without BOM: ASCII text has a zero in every odd byte.
  if (bytes.length >= 8 && bytes[1] === 0 && bytes[3] === 0 && bytes[5] === 0 && bytes[7] === 0) return new TextDecoder('utf-16le').decode(bytes);
  return new TextDecoder('utf-8').decode(bytes);
}

/** CSV bytes → rows. Throws FileFormatError on an empty, oversized or Excel file; its message is shown as written and never quotes the file. */
export function decodeCsv(bytes: Uint8Array): Row[] {
  if (!bytes.length) throw new FileFormatError('The file is empty.');
  if (bytes.length > TRADEBOOK_MAX_BYTES) throw new FileFormatError(FILE_TOO_LARGE);
  if (bytes.length >= 4 && bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04) {
    throw new FileFormatError('This is an Excel (XLSX) file. This page reads the CSV: in Console, pick CSV beside the Download button and download again.');
  }
  const rows = parseCsv(decodeText(bytes));
  if (!rows.length) throw new FileFormatError('No rows could be read from the file.');
  return rows;
}
