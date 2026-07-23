import React, { useEffect, useRef, useState } from 'react';
import { X, Camera, ScanBarcode, CheckCircle2, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';

interface BarcodeScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (scannedText: string) => void;
  title?: string;
}

export const BarcodeScannerModal: React.FC<BarcodeScannerModalProps> = ({
  isOpen,
  onClose,
  onScan,
  title = 'Scan Device Serial Number'
}) => {
  const [cameras, setCameras] = useState<Array<{ id: string; label: string }>>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');

  const html5QrcodeRef = useRef<Html5Qrcode | null>(null);
  const scannerRegionId = 'html5-qrcode-reader-region';

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setScannedResult(null);
      setErrorMsg(null);
      return;
    }

    // Get camera list when modal opens
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (devices && devices.length > 0) {
          setCameras(devices);
          // Prefer back camera on Android phones
          const backCam = devices.find(
            d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('rear') || d.label.toLowerCase().includes('environment')
          );
          const defaultCamId = backCam ? backCam.id : devices[0].id;
          setSelectedCameraId(defaultCamId);
          startScanner(defaultCamId);
        } else {
          setErrorMsg('No cameras detected on this device. You can type or paste the serial number below.');
        }
      })
      .catch((err) => {
        console.warn('Camera access warning:', err);
        setErrorMsg('Camera permission not granted or unavailable. You can manually enter the serial number.');
      });

    return () => {
      stopScanner();
    };
  }, [isOpen]);

  const startScanner = async (cameraId: string) => {
    try {
      await stopScanner();

      const html5QrCode = new Html5Qrcode(scannerRegionId, {
        formatsToSupport: [
          Html5QrcodeSupportedFormats.QR_CODE,
          Html5QrcodeSupportedFormats.CODE_128,
          Html5QrcodeSupportedFormats.CODE_39,
          Html5QrcodeSupportedFormats.EAN_13,
          Html5QrcodeSupportedFormats.EAN_8,
          Html5QrcodeSupportedFormats.UPC_A,
          Html5QrcodeSupportedFormats.UPC_E,
          Html5QrcodeSupportedFormats.DATA_MATRIX
        ],
        verbose: false
      });

      html5QrcodeRef.current = html5QrCode;

      setIsScanning(true);
      setErrorMsg(null);

      await html5QrCode.start(
        cameraId,
        {
          fps: 10,
          qrbox: { width: 280, height: 180 }
        },
        (decodedText) => {
          // Successfully scanned!
          setScannedResult(decodedText);
          onScan(decodedText);
          // Pause camera and show success feedback briefly before closing
          stopScanner();
          setTimeout(() => {
            onClose();
          }, 800);
        },
        (errorMessage) => {
          // Frame decode errors are normal while scanning
        }
      );
    } catch (err: any) {
      console.error('Failed to start scanner:', err);
      setIsScanning(false);
      setErrorMsg('Could not access camera feed. Please check camera permissions.');
    }
  };

  const stopScanner = async () => {
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop();
        html5QrcodeRef.current.clear();
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
    }
    setIsScanning(false);
  };

  const handleCameraChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    setSelectedCameraId(newId);
    if (newId) {
      startScanner(newId);
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualInput.trim()) {
      onScan(manualInput.trim());
      onClose();
    }
  };

  const simulateRandomScan = () => {
    const randomSerial = 'SN' + Math.random().toString(36).substring(2, 10).toUpperCase();
    onScan(randomSerial);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 text-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-800 animate-in fade-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
              <ScanBarcode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100">{title}</h3>
              <p className="text-[11px] text-slate-400">Position barcode/QR tag inside viewfinder</p>
            </div>
          </div>
          <button 
            onClick={() => {
              stopScanner();
              onClose();
            }} 
            className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          {/* Camera Selector */}
          {cameras.length > 1 && (
            <div className="flex items-center gap-2">
              <Camera className="w-4 h-4 text-slate-400" />
              <select
                value={selectedCameraId}
                onChange={handleCameraChange}
                className="w-full bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500"
              >
                {cameras.map(cam => (
                  <option key={cam.id} value={cam.id}>
                    {cam.label || `Camera (${cam.id.substring(0, 5)}...)`}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Video Scanner Container */}
          <div className="relative rounded-xl overflow-hidden bg-black border border-slate-800 min-h-[240px] flex flex-col items-center justify-center">
            <div id={scannerRegionId} className="w-full h-full" />

            {/* Success Overlay */}
            {scannedResult && (
              <div className="absolute inset-0 bg-emerald-900/90 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center z-20 space-y-2 animate-in zoom-in-90">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce" />
                <p className="text-xs text-emerald-200 uppercase font-semibold tracking-wider">Scanned Serial Code</p>
                <p className="text-lg font-mono font-bold text-white bg-black/40 px-4 py-2 rounded-lg border border-emerald-500/40">
                  {scannedResult}
                </p>
              </div>
            )}

            {/* Error or Fallback Message */}
            {errorMsg && !isScanning && !scannedResult && (
              <div className="p-6 text-center space-y-3">
                <AlertCircle className="w-10 h-10 text-amber-400 mx-auto" />
                <p className="text-xs text-slate-300">{errorMsg}</p>
                <button
                  onClick={simulateRandomScan}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 text-xs rounded-lg border border-slate-700 inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Demo Serial
                </button>
              </div>
            )}
          </div>

          {/* Manual Entry Form */}
          <form onSubmit={handleManualSubmit} className="pt-2 border-t border-slate-800 space-y-2">
            <label className="block text-xs font-semibold text-slate-400">Manual Entry / USB Barcode Scanner</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Type or paste serial number..."
                className="w-full bg-slate-800 border border-slate-700 text-slate-100 text-xs rounded-xl px-3 py-2.5 font-mono focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={!manualInput.trim()}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-semibold text-xs rounded-xl transition-colors whitespace-nowrap"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
