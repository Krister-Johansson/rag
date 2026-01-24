# Parser Implementation Roadmap

Currently supporting **text files only**. This document tracks future parser implementations for the RAG system.

## Current Status

| File Type                                                 | Status  | Notes                  |
| --------------------------------------------------------- | ------- | ---------------------- |
| Text files (.txt, .md, .json, .js, .ts, .xml, .yaml, .sh) | ✅ Done | Direct text extraction |

## Planned Parsers

### PDF Files

- **Priority:** High
- **Recommended approach:** Client-side parsing with [pdf.js](https://mozilla.github.io/pdf.js/)
- **Why client-side?** PDFs can use hundreds of MB of memory and require a large pdfjs bundle. Browser already has the file, making it free and efficient.
- **Docs:** https://docs.convex.dev/agents/rag#parsing-pdfs

```typescript
// Example: Parse PDF in browser, send text to server
import * as pdfjsLib from 'pdfjs-dist'

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
  const pages = await Promise.all(
    Array.from({ length: pdf.numPages }, (_, i) =>
      pdf.getPage(i + 1).then((page) => page.getTextContent()),
    ),
  )
  return pages
    .map((page) => page.items.map((item) => item.str).join(' '))
    .join('\n')
}
```

### Images

- **Priority:** Medium
- **Recommended approach:** LLM-based description/transcription
- **Docs:** https://docs.convex.dev/agents/rag#parsing-images

```typescript
// Example: Use LLM to describe image
const description = await thread.generateText({
  message: {
    role: 'user',
    content: [{ type: 'image', data: url, mimeType: blob.type }],
  },
})
```

### Audio Files

- **Priority:** Low
- **Recommended approach:** Transcription via Whisper API or similar
- **File types:** .mp3, .wav, .m4a, .ogg, .webm

```typescript
// Example: Transcribe with OpenAI Whisper
const transcription = await openai.audio.transcriptions.create({
  file: audioFile,
  model: 'whisper-1',
})
```

### Video Files

- **Priority:** Low
- **Recommended approach:**
  1. Extract audio track → transcribe
  2. Sample frames → describe with vision LLM
- **File types:** .mp4, .webm, .mov
- **Note:** May need external service or ffmpeg for audio extraction

### Office Documents

#### Word Documents (.docx)

- **Priority:** Medium
- **Recommended approach:** Use [mammoth.js](https://github.com/mwilliamson/mammoth.js) for extraction
- **Alternative:** LLM-based parsing (slower, more expensive)

```typescript
// Example with mammoth
import mammoth from 'mammoth'
const result = await mammoth.extractRawText({ arrayBuffer })
const text = result.value
```

#### Excel Spreadsheets (.xlsx)

- **Priority:** Low
- **Recommended approach:** Use [SheetJS](https://sheetjs.com/) for extraction
- **Challenge:** Deciding how to represent tabular data as text

```typescript
// Example with SheetJS
import * as XLSX from 'xlsx'
const workbook = XLSX.read(arrayBuffer)
const text = workbook.SheetNames.map((name) =>
  XLSX.utils.sheet_to_csv(workbook.Sheets[name]),
).join('\n\n')
```

#### PowerPoint (.pptx)

- **Priority:** Low
- **Recommended approach:** LLM-based parsing or specialized library
- **Note:** Complex due to mixed content (text, images, charts)

### Other Formats

#### HTML/Web Pages

- **Priority:** Low
- **Approach:** Strip tags, extract main content
- **Library:** [cheerio](https://cheerio.js.org/) or [jsdom](https://github.com/jsdom/jsdom)

#### EPub (eBooks)

- **Priority:** Low
- **Library:** [epub.js](https://github.com/futurepress/epub.js)

## Implementation Checklist

When adding a new parser:

1. [ ] Create parser class implementing `FileParser` interface in `parsers.ts`
2. [ ] Add parser to `PARSERS` array
3. [ ] Update MIME type handling if needed
4. [ ] Add client-side extraction component (if browser-side parsing needed)
5. [ ] Test with sample files
6. [ ] Update this document

## Architecture Notes

The parser system in `convex/parsers.ts` uses a registry pattern:

```typescript
interface FileParser {
  canParse(mimeType: string): boolean
  parse(content: Blob, fileName: string, mimeType: string): Promise<ParseResult>
}

const PARSERS: FileParser[] = [
  new TextFileParser(),
  // Add new parsers here
]
```

For parsers that need LLM or external APIs, consider:

- Rate limiting
- Cost tracking
- Async processing with status updates
- Caching for repeated content

## Resources

- [Convex RAG Documentation](https://docs.convex.dev/agents/rag)
- [Convex RAG Example Repo](https://github.com/get-convex/rag)
- [LangChain Text Splitters](https://js.langchain.com/docs/modules/data_connection/document_transformers/)
