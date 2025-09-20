import React, { forwardRef, useLayoutEffect, useRef, useState, useEffect } from 'react';
import ImageIcon from './icons/ImageIcon';
import PaintBrushIcon from './icons/PaintBrushIcon';
import type { MaskingTool } from './MaskingToolbar';
import type { ImageFile, Tool } from '../types';

interface MainAreaProps {
    activeImage: HTMLImageElement | null;
    selectedTool: Tool;
    mainImageRatio: number | null;
    onReset: () => void;
    onUndo: () => void;
    galleryImages: { id: string, src: string }[];
    activeImageSrc: string | null;
    onSelectImage: (src: string) => void;
    onSetAsMainImage: (src: string) => void;
    onMaskChange: (file: ImageFile | null) => void;
    maskImage: ImageFile | null;
    mainImageSrc: string | null;
    maskingTool: MaskingTool;
    brushSize: number;
}

const MainArea = forwardRef<HTMLCanvasElement, MainAreaProps>((props, ref) => {
    const { activeImage, selectedTool, onReset, onUndo, galleryImages, activeImageSrc, onSelectImage, onSetAsMainImage, onMaskChange, mainImageRatio, maskImage, mainImageSrc, maskingTool, brushSize } = props;
    
    const maskCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const isDrawing = useRef(false);
    const lastPos = useRef<{x: number, y: number} | null>(null);

    const [hasMask, setHasMask] = useState(false);
    const [cursorPos, setCursorPos] = useState<{x: number, y: number} | null>(null);

    const isMaskingAvailable = activeImage && selectedTool !== 'Compose';

    useLayoutEffect(() => {
        const imageCanvas = (ref as React.RefObject<HTMLCanvasElement>)?.current;
        const maskCanvas = maskCanvasRef.current;
        const container = containerRef.current;
        if (!imageCanvas || !container || !maskCanvas) return;

        const ctx = imageCanvas.getContext('2d');
        const maskCtx = maskCanvas.getContext('2d');
        if (!ctx || !maskCtx) return;
        
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        let canvasRatio;
        if (mainImageRatio) {
            canvasRatio = mainImageRatio;
        } else if (activeImage && activeImage.naturalWidth > 0 && isFinite(activeImage.naturalWidth / activeImage.naturalHeight)) {
            canvasRatio = activeImage.naturalWidth / activeImage.naturalHeight;
        } else {
            canvasRatio = 16 / 9; // Default fallback
        }
        
        let canvasWidth = containerWidth;
        let canvasHeight = containerWidth / canvasRatio;
        if (canvasHeight > containerHeight) {
            canvasHeight = containerHeight;
            canvasWidth = containerHeight * canvasRatio;
        }
        
        imageCanvas.width = canvasWidth;
        imageCanvas.height = canvasHeight;
        maskCanvas.width = canvasWidth;
        maskCanvas.height = canvasHeight;
        
        ctx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        
        if (!maskImage) {
            maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        }

        if (activeImage) {
            ctx.drawImage(activeImage, 0, 0, imageCanvas.width, imageCanvas.height);
            
            if (maskImage && activeImageSrc === mainImageSrc) {
                const maskImg = new Image();
                maskImg.onload = () => {
                    maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
                    maskCtx.globalCompositeOperation = 'source-over';
                    maskCtx.drawImage(maskImg, 0, 0, maskCanvas.width, maskCanvas.height);
                    
                    maskCtx.globalCompositeOperation = 'source-in';
                    maskCtx.fillStyle = 'rgba(191, 96, 255, 0.7)';
                    maskCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
                    setHasMask(true);
                }
                maskImg.src = `data:${maskImage.mimeType};base64,${maskImage.data}`;
            } else {
                 setHasMask(false);
                 maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
            }
        } else {
            setHasMask(false);
            maskCtx.clearRect(0, 0, maskCanvas.width, maskCanvas.height);
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeImage, ref, mainImageRatio, maskImage, mainImageSrc, activeImageSrc]);


    const getCanvasCoords = (clientX: number, clientY: number, canvas: HTMLCanvasElement | null) => {
        if (!canvas) return { x: 0, y: 0 };
        const rect = canvas.getBoundingClientRect();
        return {
            x: clientX - rect.left,
            y: clientY - rect.top
        };
    };

    const handleDrawingStart = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isMaskingAvailable) return;
        isDrawing.current = true;
        const clientX = 'touches' in e.nativeEvent ? e.nativeEvent.touches[0].clientX : e.nativeEvent.clientX;
        const clientY = 'touches' in e.nativeEvent ? e.nativeEvent.touches[0].clientY : e.nativeEvent.clientY;
        lastPos.current = getCanvasCoords(clientX, clientY, maskCanvasRef.current);
    };

    const drawOnMask = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing.current || !isMaskingAvailable) return;
        
        const clientX = 'touches' in e.nativeEvent ? e.nativeEvent.touches[0].clientX : e.nativeEvent.clientX;
        const clientY = 'touches' in e.nativeEvent ? e.nativeEvent.touches[0].clientY : e.nativeEvent.clientY;
        const currentPos = getCanvasCoords(clientX, clientY, maskCanvasRef.current);

        const ctx = maskCanvasRef.current?.getContext('2d');
        if (!ctx || !lastPos.current) return;

        ctx.strokeStyle = 'rgba(191, 96, 255, 0.7)';
        ctx.fillStyle = 'rgba(191, 96, 255, 0.7)';
        ctx.lineWidth = brushSize;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        
        if (maskingTool === 'brush') {
            ctx.globalCompositeOperation = 'source-over';
        } else { // eraser
            ctx.globalCompositeOperation = 'destination-out';
        }

        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(currentPos.x, currentPos.y);
        ctx.stroke();

        lastPos.current = currentPos;
        if (!hasMask) setHasMask(true);
    };

    const stopDrawing = () => {
        if (!isDrawing.current) return;
        isDrawing.current = false;
        lastPos.current = null;

        const maskCanvas = maskCanvasRef.current;
        if (maskCanvas && hasMask) {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = maskCanvas.width;
            tempCanvas.height = maskCanvas.height;
            const tempCtx = tempCanvas.getContext('2d');
            
            if (tempCtx) {
                // 1. Draw the user's strokes (purple, semi-transparent)
                tempCtx.drawImage(maskCanvas, 0, 0);
                
                // 2. Use source-in to make the strokes opaque white
                tempCtx.globalCompositeOperation = 'source-in';
                tempCtx.fillStyle = 'white';
                tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                
                // 3. Use destination-over to draw black behind the white strokes
                tempCtx.globalCompositeOperation = 'destination-over';
                tempCtx.fillStyle = 'black';
                tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
                
                const dataUrl = tempCanvas.toDataURL('image/png');
                const base64Data = dataUrl.split(',')[1];
                onMaskChange({ mimeType: 'image/png', data: base64Data });
            }
        }
    };
    
    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isMaskingAvailable) return;
        const coords = getCanvasCoords(e.clientX, e.clientY, maskCanvasRef.current);
        setCursorPos(coords);
        if(isDrawing.current) drawOnMask(e);
    };

    const handleDownload = () => {
        if (!activeImageSrc) return;
        const link = document.createElement('a');
        link.href = activeImageSrc;
        link.download = `banana-ai-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="main-area flex-1 flex flex-col items-center justify-center p-4 lg:rounded-r-lg bg-slate-900">
             <div className="tools w-full flex justify-center gap-3 mb-4">
                <button onClick={onReset} className="px-4 py-2 bg-slate-700 text-slate-200 text-sm font-semibold rounded-md hover:bg-slate-600 transition-colors">✨ 싹 지우기</button>
                <button onClick={onUndo} className="px-4 py-2 bg-slate-700 text-slate-200 text-sm font-semibold rounded-md hover:bg-slate-600 transition-colors">↩️ 되돌리기</button>
                <button onClick={handleDownload} disabled={!activeImageSrc} className="px-4 py-2 bg-sky-600 text-white text-sm font-semibold rounded-md hover:bg-sky-700 transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">⬇️ 다운로드</button>
            </div>
            <div ref={containerRef} className="canvas-area w-full flex-1 min-h-0 flex items-center justify-center bg-black/20 rounded-lg relative">
                {activeImage ? (
                    <>
                        <canvas ref={ref} className="max-w-full max-h-full object-contain rounded-md shadow-lg absolute"></canvas>
                        <canvas
                            ref={maskCanvasRef}
                            className={`max-w-full max-h-full object-contain absolute ${isMaskingAvailable ? 'cursor-none' : 'pointer-events-none'}`}
                            onMouseDown={handleDrawingStart}
                            onMouseMove={handleMouseMove}
                            onMouseUp={stopDrawing}
                            onMouseLeave={() => { stopDrawing(); setCursorPos(null); }}
                            onMouseEnter={handleMouseMove}
                            onTouchStart={handleDrawingStart}
                            onTouchMove={drawOnMask}
                            onTouchEnd={stopDrawing}
                        ></canvas>
                        {isMaskingAvailable && cursorPos && (
                            <div 
                                className="absolute bg-white/50 rounded-full border border-black/50 pointer-events-none -translate-x-1/2 -translate-y-1/2"
                                style={{
                                    left: cursorPos.x,
                                    top: cursorPos.y,
                                    width: brushSize,
                                    height: brushSize
                                }}
                            />
                        )}
                    </>
                ) : (
                    <div className="image-placeholder text-center text-slate-500">
                        <ImageIcon className="mx-auto mb-4 w-16 h-16" />
                        <h3 className="text-lg font-semibold">✨ 멋진 이미지가 여기에 나타날 거예요!</h3>
                        <p className="text-sm">왼쪽 메뉴에서 이미지를 만들거나 편집해보세요.</p>
                    </div>
                )}
            </div>
             {galleryImages.length > 0 && (
                <div className="gallery-area w-full pt-4 overflow-x-auto horizontal-gallery">
                    <div className="flex space-x-2 pb-2">
                        {galleryImages.map(img => (
                             <div key={img.id} className="relative group flex-shrink-0">
                                <button 
                                    onClick={() => onSelectImage(img.src)}
                                    className={`w-24 h-24 rounded-md overflow-hidden border-2 transition-colors ${activeImageSrc === img.src ? 'border-sky-500' : 'border-transparent hover:border-slate-600'}`}
                                    aria-label={`Select image ${img.id}`}
                                >
                                    <img src={img.src} alt={`Image ${img.id}`} className="w-full h-full object-cover" />
                                </button>
                                <button 
                                    onClick={() => onSetAsMainImage(img.src)}
                                    className="absolute top-1 right-1 bg-slate-800/60 backdrop-blur-sm p-1.5 rounded-full text-white opacity-0 group-hover:opacity-100 hover:bg-sky-600 transition-all duration-200"
                                    title="메인 이미지로 사용"
                                >
                                    <PaintBrushIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
});

MainArea.displayName = 'MainArea';

export default MainArea;