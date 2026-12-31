import { CapacitorBarcodeScanner, CapacitorBarcodeScannerAndroidScanningLibrary, CapacitorBarcodeScannerCameraDirection, CapacitorBarcodeScannerScanOrientation, CapacitorBarcodeScannerTypeHint } from '@capacitor/barcode-scanner'
import { tr } from '../i18n'

/** The phone's own scanner. Gives the product number, '' when it was closed, or throws when the camera can't open. */
export async function scanWithPhone() {
  let text: string
  try {
    const result = await CapacitorBarcodeScanner.scanBarcode({
      hint: CapacitorBarcodeScannerTypeHint.ALL,
      scanInstructions: tr('قرّب الباركود وثبّت الهاتف', 'Move close and hold the barcode steady'),
      cameraDirection: CapacitorBarcodeScannerCameraDirection.BACK,
      scanOrientation: CapacitorBarcodeScannerScanOrientation.PORTRAIT,
      cancelButtonAccessibilityLabel: tr('إغلاق', 'Close'),
      // Google's reader reports usage to Google. This one stays on the phone.
      android: { scanningLibrary: CapacitorBarcodeScannerAndroidScanningLibrary.ZXING },
    })
    text = result.ScanResult.trim()
  } catch (error) {
    if (/cancel/i.test(error instanceof Error ? error.message : '')) return ''
    throw error
  }
  if (text && !/^(\d{8}|\d{12,14})$/.test(text)) throw new Error('not-a-product')
  return text
}
