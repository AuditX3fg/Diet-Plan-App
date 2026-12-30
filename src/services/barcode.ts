const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'] as const

export interface BarcodeReader { detect(source: HTMLVideoElement | ImageBitmap): Promise<{ rawValue: string }[]> }

interface NativeDetector {
  new (options: { formats: string[] }): BarcodeReader
  getSupportedFormats?(): Promise<string[]>
}

let reader: Promise<BarcodeReader> | undefined

async function createReader(): Promise<BarcodeReader> {
  const Native = (window as unknown as { BarcodeDetector?: NativeDetector }).BarcodeDetector
  if (Native) {
    const supported = await Native.getSupportedFormats?.().catch(() => []) ?? []
    if (supported.includes('ean_13')) return new Native({ formats: FORMATS.filter((format) => supported.includes(format)) })
  }
  // iPhone and several other browsers have no reader of their own, so they download ours.
  const [{ BarcodeDetector, prepareZXingModule }, { default: wasm }] = await Promise.all([import('barcode-detector/ponyfill'), import('zxing-wasm/reader/zxing_reader.wasm?url')])
  await prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => path.endsWith('.wasm') ? wasm : prefix + path }, fireImmediately: true })
  return new BarcodeDetector({ formats: [...FORMATS] })
}

/** The browser's own barcode reader when it has one, ours when it doesn't. */
export function barcodeReader() {
  reader ??= createReader().catch((error) => { reader = undefined; throw error })
  return reader
}
