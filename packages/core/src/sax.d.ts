// The part of sax 1.8 that results.ts uses (ADR-008). sax ships no types; this avoids a second dependency.
declare module "sax" {
  interface Tag {
    name: string;
    attributes: Record<string, string>;
  }
  interface SAXParser {
    onopentag: (tag: Tag) => void;
    onclosetag: (name: string) => void;
    onerror: (error: Error) => void;
    write(text: string): SAXParser;
    close(): SAXParser;
  }
  const sax: { parser(strict: boolean, options?: { trim?: boolean; normalize?: boolean }): SAXParser };
  export default sax;
}
