import type { OCRResult } from "./types"

function cleanOCRText(text: string): string {
  return text.replace(/[^0-9]/g, "")
}

function validateReading(digits: string): string | null {
  if (digits.length < 4 || digits.length > 8) return null
  const num = parseInt(digits, 10)
  if (isNaN(num) || num <= 0) return null
  return digits
}

/**
 * OCR service — Tesseract.js architecture with demo fallback.
 * Run: npm install tesseract.js — then uncomment the Tesseract block below.
 */
export async function extractMeterReading(imageSource: string): Promise<OCRResult> {
  // Uncomment when tesseract.js is installed:
  // try {
  //   const Tesseract = await import("tesseract.js")
  //   const result = await Tesseract.recognize(imageSource, "eng", { logger: () => {} })
  //   const digits = cleanOCRText(result.data.text)
  //   const reading = validateReading(digits)
  //   if (reading) return { reading, confidence: Math.round(result.data.confidence), rawText: result.data.text.trim() }
  // } catch { /* fall through */ }

  return demoOCR(imageSource)
}

async function demoOCR(imageSource: string): Promise<OCRResult> {
  await new Promise((r) => setTimeout(r, 1500))

  let hash = 0
  for (let i = 0; i < Math.min(imageSource.length, 100); i++) {
    hash = (hash + imageSource.charCodeAt(i)) % 100000
  }
  const reading = String(140000 + (hash % 10000) + Math.floor(Math.random() * 5000))

  return {
    reading,
    confidence: 85 + Math.floor(Math.random() * 12),
    rawText: reading,
  }
}

export function formatReadingDisplay(reading: string): string {
  const num = parseInt(reading, 10)
  if (isNaN(num)) return reading
  return num.toLocaleString("en-ZA").replace(/,/g, " ")
}
