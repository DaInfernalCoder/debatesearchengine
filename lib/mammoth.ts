import mammoth from 'mammoth';

// Custom style map to handle debate card formatting
const styleMap = [
  "p[style-name='Heading 2'] => h2:fresh",
  "p[style-name='Card Title'] => h2:fresh",
  "r[style-name='Strong'] => strong",
  "highlight => mark",
];

interface MammothMessage {
  type: string;
  message: string;
}

export interface ParsedDocx {
  html: string;
  messages: MammothMessage[];
}

export async function parseDocx(buffer: Buffer): Promise<ParsedDocx> {
  const result = await mammoth.convertToHtml(
    { buffer },
    {
      styleMap,
      convertImage: mammoth.images.imgElement((image) => {
        // Skip images for now - focus on text content
        return image.read('base64').then(() => ({ src: '' }));
      }),
    }
  );

  return {
    html: result.value,
    messages: result.messages as MammothMessage[],
  };
}
