/**
 * OCR Meter Reading Capture Component
 * Handles image upload, camera capture, OCR processing, and manual override
 */

"use client"

import { useState, useRef, useEffect } from "react"
import { Camera, Upload, Check, AlertCircle, Loader } from "lucide-react"
import { ocrService } from "@/src/services/ocrService"
import type { OCRResult } from "@/src/types/models"

interface OCRCaptureComponentProps {
  onReadingConfirmed: (reading: string, imageUrl?: string, confidence?: number) => void
  onCancel?: () => void
}

export function OCRCaptureComponent({
  onReadingConfirmed,
  onCancel,
}: OCRCaptureComponentProps) {
  const [mode, setMode] = useState<"select" | "capture" | "upload" | "processing">(
    "select"
  )
  const [image, setImage] = useState<string | null>(null)
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null)
  const [manualReading, setManualReading] = useState<string>("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Initialize camera
  useEffect(() => {
    if (mode === "capture") {
      initializeCamera()
    }

    return () => {
      stopCamera()
    }
  }, [mode])

  const initializeCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
      }
    } catch (err) {
      setError("Could not access camera. Please check permissions.")
      console.error("Camera error:", err)
    }
  }

  const stopCamera = () => {
    if (videoRef.current?.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks()
      tracks.forEach((track) => track.stop())
    }
  }

  const capturePhoto = () => {
    if (!videoRef.current || !canvasRef.current) return

    const ctx = canvasRef.current.getContext("2d")
    if (!ctx) return

    canvasRef.current.width = videoRef.current.videoWidth
    canvasRef.current.height = videoRef.current.videoHeight
    ctx.drawImage(videoRef.current, 0, 0)

    const imageData = canvasRef.current.toDataURL("image/png")
    setImage(imageData)
    stopCamera()
    processImage(imageData)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const imageData = event.target?.result as string
      setImage(imageData)
      processImage(imageData, file)
    }
    reader.readAsDataURL(file)
  }

  const processImage = async (imageData: string, file?: File) => {
    setMode("processing")
    setLoading(true)
    setError(null)

    try {
      // Try to preprocess and process
      const result = await ocrService.processImage(file || imageData)
      setOcrResult(result)

      if (result.reading && ocrService.isValidMeterReading(result.reading)) {
        setManualReading(result.reading)
      } else {
        setError("Could not extract a valid meter reading. Please review the image or enter manually.")
      }
    } catch (err) {
      setError(
        `OCR processing failed: ${err instanceof Error ? err.message : "Unknown error"}. Please ensure tesseract.js is installed.`
      )
    } finally {
      setLoading(false)
    }
  }

  const handleConfirmReading = () => {
    if (!manualReading) {
      setError("Please enter a reading value")
      return
    }

    if (!ocrService.isValidMeterReading(manualReading)) {
      setError("Invalid reading format. Should be 5-8 digits.")
      return
    }

    onReadingConfirmed(
      manualReading,
      image || undefined,
      ocrResult?.confidence
    )
  }

  // Selection mode
  if (mode === "select") {
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-xl font-bold">Capture Water Meter Reading</h2>

        <div className="grid grid-cols-2 gap-4">
          <button
            onClick={() => setMode("capture")}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-blue-300 bg-blue-50 p-6 hover:bg-blue-100 dark:border-blue-700 dark:bg-blue-900 dark:hover:bg-blue-800"
          >
            <Camera className="mb-2 h-8 w-8 text-blue-600 dark:text-blue-400" />
            <span className="text-sm font-medium">Take Photo</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-col items-center justify-center rounded-lg border-2 border-green-300 bg-green-50 p-6 hover:bg-green-100 dark:border-green-700 dark:bg-green-900 dark:hover:bg-green-800"
          >
            <Upload className="mb-2 h-8 w-8 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium">Upload</span>
          </button>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        {onCancel && (
          <button
            onClick={onCancel}
            className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
          >
            Cancel
          </button>
        )}
      </div>
    )
  }

  // Camera capture mode
  if (mode === "capture") {
    return (
      <div className="space-y-4 p-4">
        <h2 className="text-xl font-bold">Position Meter in Frame</h2>

        <div className="relative overflow-hidden rounded-lg bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            className="w-full"
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Capture frame guide */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute left-1/2 top-1/2 h-48 w-64 -translate-x-1/2 -translate-y-1/2 border-2 border-yellow-400" />
          </div>
        </div>

        <button
          onClick={capturePhoto}
          className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 dark:bg-blue-700 dark:hover:bg-blue-800"
        >
          Capture Photo
        </button>

        <button
          onClick={() => setMode("select")}
          className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
        >
          Back
        </button>
      </div>
    )
  }

  // Processing/review mode
  return (
    <div className="space-y-4 p-4">
      <h2 className="text-xl font-bold">Review Reading</h2>

      {image && (
        <div className="rounded-lg border-2 border-gray-300 overflow-hidden">
          <img src={image} alt="Captured meter" className="w-full" />
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center space-x-2 rounded-lg bg-blue-50 p-4 dark:bg-blue-900">
          <Loader className="h-5 w-5 animate-spin text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium">Processing image...</span>
        </div>
      )}

      {ocrResult && !loading && (
        <div className="space-y-3 rounded-lg bg-green-50 p-4 dark:bg-green-900">
          <div className="flex items-center space-x-2">
            <Check className="h-5 w-5 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-800 dark:text-green-200">
              OCR Processing Complete
            </span>
          </div>
          <div className="space-y-2 text-sm">
            <div>
              <span className="font-medium">Detected Reading:</span>
              <p className="text-lg font-bold text-green-700 dark:text-green-300">
                {ocrResult.reading || "No reading detected"}
              </p>
            </div>
            <div>
              <span className="font-medium">Confidence:</span>
              <p className="text-green-700 dark:text-green-300">
                {ocrService.formatConfidence(ocrResult.confidence)}
              </p>
            </div>
            <div>
              <span className="font-medium">Processing Time:</span>
              <p className="text-green-700 dark:text-green-300">
                {ocrResult.processingTime.toFixed(0)}ms
              </p>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-start space-x-2 rounded-lg bg-red-50 p-4 dark:bg-red-900">
          <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600 dark:text-red-400" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-800 dark:text-red-200">
              {error}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="block text-sm font-medium">
          Meter Reading (Manual Override)
        </label>
        <input
          type="text"
          value={manualReading}
          onChange={(e) => setManualReading(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter 5-8 digit reading"
          className="w-full rounded-lg border-2 border-gray-300 px-3 py-2 text-lg font-mono tracking-widest placeholder-gray-400 focus:border-blue-500 focus:outline-none dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500"
        />
      </div>

      <button
        onClick={handleConfirmReading}
        disabled={!manualReading || loading}
        className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400 dark:bg-blue-700 dark:hover:bg-blue-800 dark:disabled:bg-gray-600"
      >
        Confirm Reading
      </button>

      <button
        onClick={() => setMode("select")}
        className="w-full rounded-lg bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
      >
        Back
      </button>
    </div>
  )
}
