import React, { useRef, useEffect, useState } from 'react';
import Button from '../ui/Button';

interface CameraCaptureModalProps {
    onClose: () => void;
    onCapture: (imageDataUrl: string) => void;
}

const CameraCaptureModal: React.FC<CameraCaptureModalProps> = ({ onClose, onCapture }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isFlashSupported, setIsFlashSupported] = useState(false);
    const [isFlashOn, setIsFlashOn] = useState(false);

    useEffect(() => {
        const startCamera = async () => {
            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({ 
                    video: { facingMode: 'environment' } 
                });
                streamRef.current = mediaStream;
                if (videoRef.current) {
                    videoRef.current.srcObject = mediaStream;
                }
                
                // Check for torch support
                const videoTrack = mediaStream.getVideoTracks()[0];
                if (videoTrack && 'getCapabilities' in videoTrack) {
                    const capabilities = videoTrack.getCapabilities();
                    // @ts-ignore: `torch` is a valid capability but may not be in all TS libs
                    if (capabilities.torch) {
                        setIsFlashSupported(true);
                    }
                }

            } catch (err) {
                console.error("Error accessing camera:", err);
                setError("Could not access camera. Please ensure permissions are granted and you are on a secure (HTTPS) connection.");
            }
        };

        startCamera();

        // Cleanup function to stop the stream when the component unmounts
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    const handleCapture = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            
            if (context) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
                context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
                
                const imageDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                onCapture(imageDataUrl);
                onClose();
            }
        }
    };

    const toggleFlash = async () => {
        if (!streamRef.current || !isFlashSupported) return;
        
        const videoTrack = streamRef.current.getVideoTracks()[0];
        try {
            const newFlashState = !isFlashOn;
            // The 'torch' constraint is non-standard. A type assertion is used to bypass strict type checking.
            await videoTrack.applyConstraints({
                advanced: [{ torch: newFlashState } as any]
            });
            setIsFlashOn(newFlashState);
        } catch (err) {
            console.error("Error applying torch constraint:", err);
            setError("Could not control the flash. It might not be supported on this device.");
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl">
                <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">Capture Image</h3>
                    {error ? (
                        <div className="text-red-600 bg-red-100 dark:bg-red-900/50 dark:text-red-300 p-4 rounded-md">{error}</div>
                    ) : (
                        <div className="relative bg-black rounded-md overflow-hidden aspect-video">
                            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                            <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                                <div className="w-[90%] h-[70%] max-w-md rounded-xl shadow-[0_0_0_9999px_rgba(0,0,0,0.6)] border-4 border-dashed border-white/70"></div>
                                <p className="text-white text-lg font-semibold mt-6 text-center drop-shadow-md">
                                    Position the document inside the frame
                                </p>
                            </div>
                            <canvas ref={canvasRef} className="hidden" />
                        </div>
                    )}
                </div>
                <div className="bg-gray-50 dark:bg-gray-700/50 px-6 py-4 flex justify-between items-center rounded-b-lg">
                    {/* Left side: Flash button */}
                    <div>
                        {isFlashSupported && (
                            <button
                                type="button"
                                onClick={toggleFlash}
                                className={`p-3 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-50 dark:focus:ring-offset-gray-700/50 ${
                                    isFlashOn 
                                    ? 'bg-yellow-400 text-gray-900 focus:ring-yellow-500' 
                                    : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-300 dark:hover:bg-gray-500 focus:ring-pink-500'
                                }`}
                                aria-label="Toggle Flash"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                            </button>
                        )}
                    </div>

                    {/* Right side: Action buttons */}
                    <div className="flex gap-3">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
                        <Button type="button" onClick={handleCapture} disabled={!!error}>Take Picture</Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CameraCaptureModal;