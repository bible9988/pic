import React from 'react';
import BrushIcon from './icons/BrushIcon';
import EraserIcon from './icons/EraserIcon';
import TrashIcon from './icons/TrashIcon';

export type MaskingTool = 'brush' | 'eraser';

interface MaskingToolbarProps {
    tool: MaskingTool;
    onToolChange: (tool: MaskingTool) => void;
    brushSize: number;
    onBrushSizeChange: (size: number) => void;
    onClear: () => void;
}

const MaskingToolbar: React.FC<MaskingToolbarProps> = ({ tool, onToolChange, brushSize, onBrushSizeChange, onClear }) => {
    return (
        <div className="absolute bottom-0 left-0 right-0 z-10">
            <div className="masking-tools w-full flex justify-center items-center gap-4 py-2 px-4 bg-slate-800/80 backdrop-blur-sm rounded-b-lg">
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => onToolChange('brush')}
                        className={`p-2 rounded-md transition-colors ${tool === 'brush' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                        title="마스킹 브러시"
                        aria-label="Masking Brush"
                    >
                        <BrushIcon className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={() => onToolChange('eraser')}
                        className={`p-2 rounded-md transition-colors ${tool === 'eraser' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                        title="마스킹 지우개"
                        aria-label="Masking Eraser"
                    >
                        <EraserIcon className="w-5 h-5" />
                    </button>
                </div>
                <div className="flex items-center gap-3 flex-1 max-w-xs">
                    <span className="text-sm font-medium text-slate-300">크기:</span>
                    <input
                        type="range"
                        min="5"
                        max="100"
                        value={brushSize}
                        onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                        aria-label="Brush Size"
                    />
                </div>
                <button
                    onClick={onClear}
                    className="p-2 rounded-md bg-slate-700 hover:bg-red-500/80 transition-colors"
                    title="마스크 지우기"
                    aria-label="Clear Mask"
                >
                    <TrashIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

export default MaskingToolbar;
