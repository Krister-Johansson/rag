/**
 * File Parsers Module
 *
 * Extensible parser architecture for extracting text from different file types.
 * Currently supports text files, with easy extension points for:
 * - PDF parsing (recommended: pdf.js in browser, then send text to server)
 * - Image parsing (via LLM description)
 * - Office documents
 *
 * Following Convex RAG best practices:
 * @see https://docs.convex.dev/agents/rag
 */

// Parser result type
export type ParseResult =
  | { success: true; text: string; metadata?: Record<string, unknown> }
  | { success: false; error: string; skipped?: boolean }

// Parser interface for extensibility
export interface FileParser {
  /** Check if this parser can handle the given mime type */
  canParse: (mimeType: string) => boolean
  /** Parse the file content and return extracted text */
  parse: (
    content: Blob,
    fileName: string,
    mimeType: string,
  ) => Promise<ParseResult>
}

// ============================================================================
// Text File Parser
// ============================================================================

const TEXT_MIME_PREFIXES = [
  'text/',
  'application/json',
  'application/javascript',
  'application/typescript',
  'application/xml',
  'application/x-yaml',
  'application/x-sh',
]

class TextFileParser implements FileParser {
  canParse(mimeType: string): boolean {
    return TEXT_MIME_PREFIXES.some((prefix) => mimeType.startsWith(prefix))
  }

  async parse(
    content: Blob,
    _fileName: string,
    _mimeType: string,
  ): Promise<ParseResult> {
    try {
      const text = await content.text()

      if (!text || text.trim().length === 0) {
        return { success: false, error: 'Empty file', skipped: true }
      }

      return { success: true, text }
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to read text file',
      }
    }
  }
}

// ============================================================================
// Placeholder parsers for future implementation
// ============================================================================

// TODO: PDF Parser
// For PDFs, the recommended approach is to use pdf.js in the browser
// and send the extracted text to the server. See:
// https://docs.convex.dev/agents/rag#parsing-pdfs
//
// class PdfParser implements FileParser {
//   canParse(mimeType: string): boolean {
//     return mimeType === 'application/pdf'
//   }
//   async parse(content: Blob, fileName: string): Promise<ParseResult> {
//     // PDF parsing should happen client-side with pdf.js
//     // This would receive pre-extracted text from the client
//     return { success: false, error: 'PDF parsing requires client-side extraction', skipped: true }
//   }
// }

// TODO: Image Parser (via LLM)
// Images can be parsed by sending them to an LLM for description.
// See: https://docs.convex.dev/agents/rag#parsing-images
//
// class ImageParser implements FileParser {
//   canParse(mimeType: string): boolean {
//     return mimeType.startsWith('image/')
//   }
//   async parse(content: Blob, fileName: string, mimeType: string): Promise<ParseResult> {
//     // Would call LLM with image to get description
//     // const description = await generateText({ message: { role: 'user', content: [{ type: 'image', data: url, mimeType }] } })
//     return { success: false, error: 'Image parsing not implemented', skipped: true }
//   }
// }

// ============================================================================
// Parser Registry
// ============================================================================

// Register all available parsers
// Add new parsers here as they are implemented
const PARSERS: Array<FileParser> = [
  new TextFileParser(),
  // new PdfParser(),
  // new ImageParser(),
]

/**
 * Parse file content using the appropriate parser
 *
 * @param content - The file blob from storage
 * @param fileName - Original file name
 * @param mimeType - MIME type of the file
 * @returns ParseResult with extracted text or error
 */
export async function parseFile(
  content: Blob,
  fileName: string,
  mimeType: string,
): Promise<ParseResult> {
  // Find a parser that can handle this file type
  const parser = PARSERS.find((p) => p.canParse(mimeType))

  if (!parser) {
    return {
      success: false,
      error: `No parser available for type: ${mimeType}`,
      skipped: true,
    }
  }

  return parser.parse(content, fileName, mimeType)
}

/**
 * Check if a file type is supported for parsing
 */
export function isSupported(mimeType: string): boolean {
  return PARSERS.some((p) => p.canParse(mimeType))
}

/**
 * Check if this is a markdown file (for special chunking)
 */
export function isMarkdown(mimeType: string): boolean {
  return mimeType === 'text/markdown' || mimeType === 'text/x-markdown'
}

/**
 * Get the list of supported MIME type patterns
 */
export function getSupportedTypes(): Array<string> {
  return TEXT_MIME_PREFIXES
}
