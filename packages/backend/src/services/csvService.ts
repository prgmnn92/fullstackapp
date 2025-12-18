import { parse } from 'csv-parse/sync';

export interface CSVData {
  headers: string[];
  rows: Record<string, string | number>[];
}

export const parseCSV = async (fileBuffer: Buffer): Promise<CSVData> => {
  try {
    // Parse CSV with headers
    const records = parse(fileBuffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      cast: (value, context) => {
        // Try to convert to number if possible
        if (context.header) return value;
        const num = Number(value);
        return isNaN(num) ? value : num;
      },
    });

    if (records.length === 0) {
      throw new Error('CSV file is empty');
    }

    // Extract headers from first record
    const headers = Object.keys(records[0]);

    return {
      headers,
      rows: records,
    };
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Failed to parse CSV: ${error.message}`);
    }
    throw new Error('Failed to parse CSV file');
  }
};
