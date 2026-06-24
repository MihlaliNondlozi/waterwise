/**
 * OCR Service
 * Production-quality water meter reading extraction using Tesseract.js
 *
 * Installation required:
 * npm install tesseract.js
 */

"use client"

import type { OCRResult } from "@/src/types/models"

/**
 * Image preprocessing utilities
 */
class ImageProcessor {
  /**
   * Convert canvas to grayscale
   */
  static toGrayscale(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext("2d")
    if (!ctx) return canvas

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data

    for (let i = 0; i < data.length; i += 4) {
      const gray =
        data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114
      data[i] = gray
      data[i + 1] = gray
      data[i + 2] = gray
    }

    ctx.putImageData(imageData, 0, 0)
    return canvas
  }

  /**
   * Improve image contrast
   */
  static improveContrast(canvas: HTMLCanvasElement, factor: number = 1.5): HTMLCanvasElement {
    const ctx = canvas.getContext("2d")
    if (!ctx) return canvas

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data

    for (let i = 0; i < data.length; i += 4) {
      data[i] = this.contrastValue(data[i], factor)
      data[i + 1] = this.contrastValue(data[i + 1], factor)
      data[i + 2] = this.contrastValue(data[i + 2], factor)
    }

    ctx.putImageData(imageData, 0, 0)
    return canvas
  }

  private static contrastValue(value: number, factor: number): number {
    return Math.round((value - 128) * factor + 128)
  }

  /**
   * Reduce image noise using median filter
   */
  static reduceNoise(canvas: HTMLCanvasElement): HTMLCanvasElement {
    const ctx = canvas.getContext("2d")
    if (!ctx) return canvas

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
    const data = imageData.data
    const width = canvas.width

    // Simple median filter for noise reduction
    const filtered = new Uint8ClampedArray(data)

    for (let i = 0; i < data.length; i += 4) {
      if (i % (width * 4) === 0) continue // Skip edges

      const pixelIndex = i / 4
      const x = pixelIndex % width
      const y = Math.floor(pixelIndex / width)

      if (x === 0 || x === width - 1 || y === 0) continue

      // Simple blur filter for noise reduction
      const neighbors = []
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const idx = ((y + dy) * width + (x + dx)) * 4
          neighbors.push(data[idx])
        }
      }

      neighbors.sort((a, b) => a - b)
      filtered[i] = neighbors[4]
    }

    ctx.putImageData(new ImageData(filtered, canvas.width, canvas.height), 0, 0)
    return canvas
  }

  /**
   * Resize image for better OCR (optimal: 200+ DPI equivalent)
   */
  static resize(canvas: HTMLCanvasElement, scale: number = 2): HTMLCanvasElement {
    const resized = document.createElement("canvas")
    resized.width = canvas.width * scale
    resized.height = canvas.height * scale

    const ctx = resized.getContext("2d")
    if (!ctx) return canvas

    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = "high"
    ctx.drawImage(canvas, 0, 0, resized.width, resized.height)

    return resized
  }
}

/**
 * Water meter reading extraction logic
 */
class MeterReadingExtractor {
  /**
   * Extract numeric sequences from text
   */
  static extractNumbers(text: string): string[] {
    // Remove common meter labels and units
    const cleaned = text
      .replace(/[A-Za-z]/g, " ")
      .replace(/[\s\-_,]/g, "")

    // Find sequences of 5-8 consecutive digits
    const numbers: string[] = []
    const matches = cleaned.match(/\d{5,8}/g) || []

    for (const match of matches) {
      // Filter out sequences that look like dates (19xx, 20xx)
      if (!match.match(/^(19|20)\d{2}$/)) {
        numbers.push(match)
      }
    }

    return numbers
  }

  /**
   * Score a potential meter reading
   */
  static scoreReading(reading: string, confidence: number): number {
    let score = confidence / 100 // Base score from OCR

    // Prefer 6-7 digit readings (typical water meters)
    const length = reading.length
    if (length === 6 || length === 7) {
      score *= 1.5
    } else if (length === 5 || length === 8) {
      score *= 1.2
    }

    // Penalize readings with duplicate consecutive digits (usually errors)
    if (/(\d)\1{2,}/.test(reading)) {
      score *= 0.7
    }

    return score
  }

  /**
   * Find the most likely meter reading
   */
  static findLikelyReading(
    extractedNumbers: string[],
    ocrConfidence: number
  ): string | null {
    if (extractedNumbers.length === 0) return null

    // If only one candidate, return it
    if (extractedNumbers.length === 1) {
      return extractedNumbers[0]
    }

    // Score each candidate
    const scored = extractedNumbers.map((reading) => ({
      reading,
      score: this.scoreReading(reading, ocrConfidence),
    }))

    // Sort by score and return the best
    scored.sort((a, b) => b.score - a.score)
    return scored[0].reading
  }
}

/**
 * Main OCR Service
 */
export const ocrService = {
  /**
   * Process image and extract water meter reading
   * Requires tesseract.js to be installed
   */
  async processImage(imageSource: string | File | Blob): Promise<OCRResult> {
    const startTime = performance.now()

    try {
      // Dynamic import to avoid bundle bloat if not used
      const Tesseract = (await import("tesseract.js")).default

      // Prepare image source
      let imagePath = imageSource
      if (imageSource instanceof File || imageSource instanceof Blob) {
        imagePath = URL.createObjectURL(imageSource)
      }

      // Run OCR
      const {
        data: { text, confidence },
      } = await Tesseract.recognize(imagePath, "eng", {
        logger: (m) => console.debug("Tesseract:", m),
      })

      // Extract meter reading
      const numbers = MeterReadingExtractor.extractNumbers(text)
      const reading = MeterReadingExtractor.findLikelyReading(numbers, confidence)

      const processingTime = performance.now() - startTime

      if (!reading) {
        return {
          reading: "",
          confidence: 0,
          rawText: text,
          processingTime,
        }
      }

      return {
        reading,
        confidence: Math.round(confidence),
        rawText: text,
        processingTime,
      }
    } catch (error) {
      console.error("OCR processing failed:", error)
      throw new Error(
        `OCR processing failed: ${error instanceof Error ? error.message : "Unknown error"}`
      )
    }
  },

  /**
   * Preprocess image before OCR for better accuracy
   */
  async preprocessImage(
    imageSource: string | File | Blob
  ): Promise<string> {
    // Create a canvas image
    const canvas = await this.createCanvasFromSource(imageSource)

    // Apply preprocessing steps
    let processed = ImageProcessor.toGrayscale(canvas)
    processed = ImageProcessor.improveContrast(processed, 1.8)
    processed = ImageProcessor.reduceNoise(processed)
    processed = ImageProcessor.resize(processed, 2)

    return processed.toDataURL("image/png")
  },

  /**
   * Create canvas from image source
   */
  async createCanvasFromSource(
    imageSource: string | File | Blob
  ): Promise<HTMLCanvasElement> {
    const canvas = document.createElement("canvas")
    const ctx = canvas.getContext("2d")

    if (!ctx) throw new Error("Could not get canvas context")

    return new Promise((resolve, reject) => {
      const img = new Image()

      img.onload = () => {
        canvas.width = img.width
        canvas.height = img.height
        ctx.drawImage(img, 0, 0)
        resolve(canvas)
      }

      img.onerror = () => reject(new Error("Failed to load image"))

      // Handle different image sources
      if (imageSource instanceof File || imageSource instanceof Blob) {
        img.src = URL.createObjectURL(imageSource)
      } else {
        img.src = imageSource as string
      }
    })
  },

  /**
   * Validate that a string is a reasonable meter reading
   */
  isValidMeterReading(reading: string): boolean {
    // Should be 5-8 digits
    if (!reading.match(/^\d{5,8}$/)) return false

    // Should not have excessive repeated digits
    if (/(\d)\1{3,}/.test(reading)) return false

    // Meter readings don't typically have leading zeros (except first digit)
    if (reading.length === 6 && reading.startsWith("00")) return false

    return true
  },

  /**
   * Format reading for display
   */
  formatReading(reading: string): string {
    if (reading.length <= 3) return reading
    return reading.replace(/\B(?=(\d{3})+(?!\d))/g, " ")
  },

  /**
   * Calculate confidence as percentage
   */
  formatConfidence(confidence: number): string {
    return `${Math.round(confidence)}%`
  },
}
