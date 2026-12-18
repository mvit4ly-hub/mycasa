// Codici a barre delle carte fedeltà: riconoscerne il tipo, disegnarli, leggerli da una foto.
export const FORMATS = { EAN13: 'EAN-13', EAN8: 'EAN-8', UPCA: 'UPC-A', Code128: 'Code 128', Code39: 'Code 39', ITF: 'ITF', Codabar: 'Codabar', QRCode: 'QR', PDF417: 'PDF417', Aztec: 'Aztec', DataMatrix: 'Data Matrix' }
const SQUARE = ['QRCode', 'Aztec', 'DataMatrix']
export const isSquare = f => SQUARE.includes(f)
// Cifra di controllo di EAN e UPC
export const checkOk = n => /^\d+$/.test(n) && [...n].reverse().reduce((t, d, i) => t + d * (i % 2 ? 3 : 1), 0) % 10 === 0
// Scritto a mano: il tipo si intuisce dalla lunghezza e dalla cifra di controllo
export const guessFormat = n => n.length === 13 && checkOk(n) ? 'EAN13' : n.length === 8 && checkOk(n) ? 'EAN8' : n.length === 12 && checkOk(n) ? 'UPCA' : 'Code128'
export const cleanCode = s => { const t = String(s || '').trim(); return /^[\d\s.-]+$/.test(t) ? t.replace(/\D/g, '') : t }
export const showCode = n => /^\d{9,}$/.test(n) ? n.length === 13 ? n.replace(/(.)(.{6})(.{6})/, '$1 $2 $3') : n.replace(/(.{4})(?=.)/g, '$1 ') : n

// Scaricato in anticipo aprendo la spesa: alla cassa deve comparire subito
export const warm = () => import('bwip-js/browser').catch(() => {})
export async function drawCode(num, format) {
  const b = await import('bwip-js/browser')
  const f = { EAN13: b.ean13, EAN8: b.ean8, UPCA: b.upca, Code128: b.code128, Code39: b.code39, ITF: b.interleaved2of5, Codabar: b.rationalizedCodabar, QRCode: b.qrcode, PDF417: b.pdf417, Aztec: b.azteccode, DataMatrix: b.datamatrix }[format] || b.code128
  return b.drawingSVG ? f({ bcid: 'x', text: num, scale: 2, ...(isSquare(format) || format === 'PDF417' ? {} : { height: 22 }), includetext: false, barcolor: '000000' }, b.drawingSVG()) : ''
}

// Lettura dalla foto, tutta sul telefono: l'immagine non viene inviata né salvata
let ready
const reader = () => ready ??= (async () => {
  const [z, { default: url }] = await Promise.all([import('zxing-wasm/reader'), import('zxing-wasm/reader/zxing_reader.wasm?url')])
  const overrides = url.startsWith('data:') ? { wasmBinary: Uint8Array.from(atob(url.split(',')[1]), c => c.charCodeAt(0)).buffer } : { locateFile: () => url }
  await z.prepareZXingModule({ overrides, fireImmediately: true })
  return z
})().catch(e => { ready = null; throw e })
export async function readCode(file) {
  const z = await reader(), pic = await createImageBitmap(file)
  for (const max of [1600, 3200, 800]) {
    const k = Math.min(1, max / Math.max(pic.width, pic.height)), w = Math.round(pic.width * k), h = Math.round(pic.height * k)
    const cv = Object.assign(document.createElement('canvas'), { width: w, height: h }), x = cv.getContext('2d'); x.drawImage(pic, 0, 0, w, h)
    const hit = (await z.readBarcodes(x.getImageData(0, 0, w, h), { tryHarder: true, tryRotate: true, tryInvert: true, maxNumberOfSymbols: 4 })).filter(r => r.isValid && r.text).map(r => ({ num: r.text, format: String(r.format).replace(/-/g, '') }))
    // Su una carta possono essercene due: si preferisce quello a righe
    const best = hit.find(r => FORMATS[r.format] && !isSquare(r.format)) || hit.find(r => FORMATS[r.format])
    if (best) return best
  }
  return null
}
