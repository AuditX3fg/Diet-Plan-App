const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'] as const

export interface BarcodeReader { detect(source: HTMLVideoElement | ImageBitmap): Promise<{ rawValue: string }[]> }

interface NativeDetector {
  new (options: { formats: string[] }): BarcodeReader
  getSupportedFormats?(): Promise<string[]>
}

let reader: Promise<BarcodeReader> | undefined

async function ourReader(): Promise<BarcodeReader> {
  const [{ BarcodeDetector, prepareZXingModule }, { default: wasm }] = await Promise.all([import('barcode-detector/ponyfill'), import('zxing-wasm/reader/zxing_reader.wasm?url')])
  await prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => path.endsWith('.wasm') ? wasm : prefix + path }, fireImmediately: true })
  return new BarcodeDetector({ formats: [...FORMATS] })
}

async function createReader(): Promise<BarcodeReader> {
  const Native = (window as unknown as { BarcodeDetector?: NativeDetector }).BarcodeDetector
  if (Native) {
    const supported = await Native.getSupportedFormats?.().catch(() => []) ?? []
    if (supported.includes('ean_13')) {
      const native = new Native({ formats: FORMATS.filter((format) => supported.includes(format)) })
      let ours: Promise<BarcodeReader> | undefined
      return {
        async detect(source) {
          const found = await native.detect(source).catch(() => [])
          // Some Android phones say they can read barcodes and then find none. A photo gets a second look from our reader.
          if (found.length || source instanceof HTMLVideoElement) return found
          ours ??= ourReader().catch((error) => { ours = undefined; throw error })
          return (await ours).detect(source)
        },
      }
    }
  }
  // iPhone and several other browsers have no reader of their own, so they download ours.
  return ourReader()
}

/** The browser's own barcode reader when it has one, ours when it doesn't. */
export function barcodeReader() {
  reader ??= createReader().catch((error) => { reader = undefined; throw error })
  return reader
}
