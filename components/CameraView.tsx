
import React, { useRef, useEffect, useState, useCallback } from 'react';

interface CameraViewProps {
  onPhotoCapture: (base64: string) => void;
  onBack: () => void;
}

const CameraView: React.FC<CameraViewProps> = ({ onPhotoCapture, onBack }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoTaken, setPhotoTaken] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setStream(stream);
    } catch (err) {
      console.error("Error accessing camera:", err);
      setError("Could not access camera. Please check permissions and try again.");
    }
  }, []);

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPhotoTaken(dataUrl);
        stream?.getTracks().forEach(track => track.stop());
      }
    }
  };

  const handleConfirm = () => {
    if (photoTaken) {
      const base64 = photoTaken.split(',')[1];
      onPhotoCapture(base64);
    }
  };

  const handleRetake = () => {
    setPhotoTaken(null);
    startCamera();
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 flex flex-col items-center">
      <h2 className="text-3xl font-bold text-cyan-400 mb-2">Step 1: Take a Photo</h2>
      <p className="text-gray-300 mb-6">Position your face in the frame and capture your picture.</p>
      
      {error && <p className="text-red-500 bg-red-900/50 p-4 rounded-lg">{error}</p>}
      
      <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl shadow-cyan-500/10 relative border-2 border-cyan-500/30">
        <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover ${photoTaken ? 'hidden' : 'block'}`}></video>
        {photoTaken && <img src={photoTaken} alt="Captured" className="w-full h-full object-cover" />}
        <canvas ref={canvasRef} className="hidden"></canvas>
      </div>

      <div className="mt-6 flex space-x-4">
        {!photoTaken ? (
          <button onClick={handleCapture} className="px-8 py-3 bg-cyan-500 text-gray-900 font-bold rounded-full hover:bg-cyan-400 transition-all text-lg shadow-lg shadow-cyan-500/30">
            Capture
          </button>
        ) : (
          <>
            <button onClick={handleRetake} className="px-8 py-3 bg-gray-600 text-white font-bold rounded-full hover:bg-gray-500 transition-all text-lg">
              Retake
            </button>
            <button onClick={handleConfirm} className="px-8 py-3 bg-green-500 text-gray-900 font-bold rounded-full hover:bg-green-400 transition-all text-lg shadow-lg shadow-green-500/30">
              Use this Photo
            </button>
          </>
        )}
      </div>
       <button onClick={onBack} className="mt-6 text-cyan-400 hover:text-cyan-300 transition-colors">
          &larr; Back to Home
       </button>
    </div>
  );
};

export default CameraView;
