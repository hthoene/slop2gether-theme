/** Position in a 1000 × 500 area, followed by pen pressure from 0 to 1 where it was measured. */
export type SignaturePoint = readonly [x: number, y: number, pressure?: number];
export type SignatureStroke = readonly SignaturePoint[];
export type SignatureValue = {
  readonly method: 'draw' | 'type';
  readonly strokes: readonly SignatureStroke[];
  readonly name: string;
};
export type SignatureExport = { color?: string; background?: string };

export const signatureSize: { readonly width: number; readonly height: number };
export const emptySignature: SignatureValue;
export function isSignatureEmpty(value: SignatureValue): boolean;
export function serializeSignature(value: SignatureValue): string;
export function parseSignature(text: string): SignatureValue | null;
export function signaturePaths(strokes: readonly SignatureStroke[]): { d: string; width: number }[];
export function signatureBounds(strokes: readonly SignatureStroke[]): {
  x: number;
  y: number;
  width: number;
  height: number;
};
export function signatureSvg(value: SignatureValue, options?: SignatureExport): string;
export function signaturePng(
  value: SignatureValue,
  options?: SignatureExport & { width?: number },
): Promise<Blob | null>;
export function renderSignature(group: SVGGElement, strokes: readonly SignatureStroke[]): void;
export function connectSignaturePad(
  pad: SVGSVGElement,
  onStrokes: (strokes: SignatureStroke[]) => void,
): () => void;
