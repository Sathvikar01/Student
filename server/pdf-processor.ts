let pdfParsePromise: Promise<any> | null = null;

async function getPdfParse() {
  if (!pdfParsePromise) {
    pdfParsePromise = import('pdf-parse').then(m => m.default || m);
  }
  return pdfParsePromise;
}

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const pdfParse = await getPdfParse();
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error(`Failed to extract text from PDF: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function validatePDFSize(buffer: Buffer, maxSizeMB: number = 10): boolean {
  const sizeMB = buffer.length / (1024 * 1024);
  return sizeMB <= maxSizeMB;
}

export function validatePDFType(mimetype: string): boolean {
  return mimetype === 'application/pdf';
}
