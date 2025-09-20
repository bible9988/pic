import React, { useRef, useEffect, useState, useLayoutEffect } from 'react';
import type { ImageFile } from '../types';

interface DrawingCanvasProps {
    onDrawingEnd: (file: ImageFile | null) => void;
    clearSignal: number;
}

const DrawingCanvas: React.FC<DrawingCanvasProps> = ({ onDrawingEnd, clearSignal }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const isDrawingRef = useRef(false);
    const [hasDrawing, setHasDrawing] = useState(false);

    useLayoutEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        if (!context) return;

        // Set canvas dimensions based on container, but with fixed resolution to avoid pixelation
        const { width, height } = canvas.getBoundingClientRect();
        canvas.width = width;
        canvas.height = height;
        
        context.lineCap = 'round';
        context.strokeStyle = 'white';
        context.lineWidth = 3;
        contextRef.current = context;
    }, []);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !contextRef.current) return;
        contextRef.current.clearRect(0, 0, canvas.width, canvas.height);
        setHasDrawing(false);
    }, [clearSignal]);

    const getCoords = (event: React.MouseEvent | React.TouchEvent): { x: number, y: number } | null => {
        const canvas = canvasRef.current;
        if (!canvas) return null;

        const rect = canvas.getBoundingClientRect();
        if ('touches' in event.nativeEvent && event.nativeEvent.touches.length > 0) {
             return {
                x: event.nativeEvent.touches[0].clientX - rect.left,
                y: event.nativeEvent.touches[0].clientY - rect.top,
            };
        }
        if ('clientX' in event.nativeEvent) {
            return {
                x: event.nativeEvent.clientX - rect.left,
                y: event.nativeEvent.clientY - rect.top,
            };
        }
        return null;
    };

    const startDrawing = (event: React.MouseEvent | React.TouchEvent) => {
        event.preventDefault();
        const coords = getCoords(event);
        if (!coords || !contextRef.current) return;
        
        contextRef.current.beginPath();
        contextRef.current.moveTo(coords.x, coords.y);
        isDrawingRef.current = true;
        setHasDrawing(true);
    };

    const draw = (event: React.MouseEvent | React.TouchEvent) => {
        event.preventDefault();
        if (!isDrawingRef.current) return;
        const coords = getCoords(event);
        if (!coords || !contextRef.current) return;

        contextRef.current.lineTo(coords.x, coords.y);
        contextRef.current.stroke();
    };

    const stopDrawing = () => {
        if (!isDrawingRef.current) return;

        if (contextRef.current) {
             contextRef.current.closePath();
        }
        isDrawingRef.current = false;
        
        const canvas = canvasRef.current;
        if (canvas && hasDrawing) {
            const dataUrl = canvas.toDataURL('image/png');
            const base64Data = dataUrl.split(',')[1];
            if (base64Data) {
                 onDrawingEnd({ mimeType: 'image/png', data: base64Data });
            }
        }
    };

    return (
        <canvas
            ref={canvasRef}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            className="w-full h-48 bg-slate-900 rounded-md border-2 border-slate-600 cursor-crosshair"
            style={{ touchAction: 'none' }}
        />
    );
};

export default DrawingCanvas;