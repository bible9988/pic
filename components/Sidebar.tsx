import React, { useState, useRef } from 'react';
import type { ImageFile, UploadType, Ratio, Tool, Style, CompositionSlot, PoseImageSource } from '../types';
import { TOOL_OPTIONS, STYLE_OPTIONS, ANGLE_PRESET_OPTIONS, RATIO_OPTIONS } from '../constants';
import { resizeImage } from '../utils/imageUtils';
import SparklesIcon from './icons/SparklesIcon';
import TranslateIcon from './icons/TranslateIcon';
import DrawingCanvas from './DrawingCanvas';
import type { MaskingTool } from './MaskingToolbar';
import BrushIcon from './icons/BrushIcon';
import EraserIcon from './icons/EraserIcon';
import TrashIcon from './icons/TrashIcon';

interface SidebarProps {
    numberOfImages: number;
    onNumberOfImagesChange: (num: number) => void;
    uploadedImages: Record<UploadType, ImageFile | null>;
    onImageUpload: (file: File, type: UploadType) => void;
    compositionImages: Record<CompositionSlot, ImageFile | null>;
    onCompositionImageUpload: (file: File, slot: CompositionSlot) => void;
    onCompositionImageChange: (image: ImageFile | null, slot: CompositionSlot) => void;
    prompt: string;
    onPromptChange: (prompt: string) => void;
    negativePrompt: string;
    onNegativePromptChange: (prompt: string) => void;
    showNegativePrompt: boolean;
    onShowNegativePromptChange: React.Dispatch<React.SetStateAction<boolean>>;
    poseImage: ImageFile | null;
    onPoseImageChange: (file: ImageFile | null) => void;
    poseImageSource: PoseImageSource;
    onPoseImageSourceChange: (source: PoseImageSource) => void;
    onGenerate: () => void;
    isLoading: boolean;
    isPromptLoading: boolean;
    onGetSuggestion: () => void;
    onTranslate: () => void;
    selectedStyle: Style;
    onStyleChange: (style: Style) => void;
    selectedRatio: Ratio;
    onRatioChange: (ratio: Ratio) => void;
    selectedTool: Tool;
    onToolChange: (tool: Tool) => void;
    onRemoveBackground: () => void;
    onEnhanceImage: () => void;
    canvasRef: React.RefObject<HTMLCanvasElement>;
    onReset: () => void;
    maskingTool: MaskingTool;
    onMaskingToolChange: (tool: MaskingTool) => void;
    brushSize: number;
    onBrushSizeChange: (size: number) => void;
    onClearMask: () => void;
    maskImage: ImageFile | null;
}

const Section: React.FC<{ title: string, children: React.ReactNode, className?: string, titleAction?: React.ReactNode }> = ({ title, children, className, titleAction }) => (
    <div className={`space-y-3 ${className}`}>
        <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-slate-400 tracking-wider uppercase">{title}</h3>
            {titleAction}
        </div>
        {children}
    </div>
);

const OptionButton: React.FC<{ active: boolean, onClick: () => void, children: React.ReactNode }> = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={`px-3 py-2 text-sm font-medium rounded-md transition-colors w-full ${active ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
    >
        {children}
    </button>
);

const ImageUploadBox: React.FC<{ onImageUpload: (file: File) => void, image: ImageFile | null, label: string, size?: 'large' | 'medium' }> = ({ onImageUpload, image, label, size = 'medium' }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const triggerFileUpload = () => fileInputRef.current?.click();

    const containerClasses = size === 'large'
        ? 'w-full h-48'
        : 'w-full h-24';
    
    const labelClasses = size === 'large'
        ? 'text-sm text-slate-300 font-semibold mt-2'
        : 'text-xs text-slate-400 mt-1';

    return (
        <div className="flex flex-col items-center">
            <button onClick={triggerFileUpload} className={`${containerClasses} bg-slate-700/50 rounded-lg border-2 border-dashed border-slate-600 hover:border-sky-500 transition-colors flex items-center justify-center relative overflow-hidden`}>
                {image ? (
                    <img src={`data:${image.mimeType};base64,${image.data}`} alt="Uploaded content" className="w-full h-full object-cover" />
                ) : (
                    <span className="text-4xl text-slate-500 font-light">+</span>
                )}
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                            onImageUpload(file);
                        }
                        if (e.target) {
                            e.target.value = '';
                        }
                    }}
                />
            </button>
            <span className={labelClasses}>{label}</span>
        </div>
    );
};

const PoseInput: React.FC<{
    poseImage: ImageFile | null;
    onPoseImageChange: (image: ImageFile | null) => void;
    poseImageSource: PoseImageSource;
    onPoseImageSourceChange: (source: PoseImageSource) => void;
}> = ({ poseImage, onPoseImageChange, poseImageSource, onPoseImageSourceChange }) => {
    const [clearCanvasSignal, setClearCanvasSignal] = useState(0);
    const poseFileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files?.[0]) {
            const file = e.target.files[0];
            try {
                const imageFile = await resizeImage(file);
                onPoseImageChange(imageFile);
            } catch (error) {
                console.error("Error resizing pose image:", error);
                // Optionally show an error to the user
            }
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex bg-slate-700 rounded-md p-1">
                <button onClick={() => onPoseImageSourceChange('upload')} className={`w-1/2 py-1 text-sm rounded ${poseImageSource === 'upload' ? 'bg-sky-600 text-white' : 'hover:bg-slate-600/50'}`}>⬆️ 업로드</button>
                <button onClick={() => onPoseImageSourceChange('draw')} className={`w-1/2 py-1 text-sm rounded ${poseImageSource === 'draw' ? 'bg-sky-600 text-white' : 'hover:bg-slate-600/50'}`}>✏️ 그리기</button>
            </div>
            {poseImageSource === 'upload' ? (
                <div>
                    {poseImage && (
                        <div className="w-full h-48 bg-slate-900 rounded-md overflow-hidden relative group border-2 border-slate-600 mb-2">
                            <img src={`data:${poseImage.mimeType};base64,${poseImage.data}`} alt="Pose reference" className="w-full h-full object-contain" />
                        </div>
                    )}
                    <button onClick={() => poseFileInputRef.current?.click()} className="w-full py-2 text-sm bg-slate-700 rounded-md hover:bg-slate-600 transition-colors">{poseImage ? '다른 이미지 선택' : '포즈 이미지 업로드'}</button>
                </div>
            ) : (
                <>
                    <DrawingCanvas onDrawingEnd={onPoseImageChange} clearSignal={clearCanvasSignal} />
                    <button onClick={() => {
                        setClearCanvasSignal(c => c + 1);
                        onPoseImageChange(null);
                    }} className="w-full py-2 text-sm bg-slate-700 rounded-md hover:bg-slate-600 transition-colors">스케치 지우기</button>
                </>
            )}
            <input type="file" accept="image/*" className="hidden" ref={poseFileInputRef} onChange={handleFileChange} />
        </div>
    );
};


const Sidebar: React.FC<SidebarProps> = (props) => {
    const {
        numberOfImages, onNumberOfImagesChange,
        uploadedImages, onImageUpload, compositionImages, onCompositionImageUpload, onCompositionImageChange, prompt, onPromptChange, negativePrompt, onNegativePromptChange, showNegativePrompt, onShowNegativePromptChange,
        poseImage, onPoseImageChange, poseImageSource, onPoseImageSourceChange, onGenerate, isLoading, isPromptLoading, onGetSuggestion, onTranslate,
        selectedStyle, onStyleChange, selectedRatio, onRatioChange, selectedTool, onToolChange, onRemoveBackground, onEnhanceImage, 
        maskingTool, onMaskingToolChange, brushSize, onBrushSizeChange, onClearMask, maskImage
    } = props;
    
    const getPromptPlaceholder = () => {
        switch(selectedTool) {
            case 'Compose':
                return "합성할 장면을 묘사해주세요. (예: 인물이 소품을 들고 있도록)";
            default:
                 if (maskImage) {
                    return "마스크 영역을 어떻게 바꿀까요? (예: 파란색 드레스로 변경)";
                }
                return "어떻게 수정할까요? (예: 그림을 유화 스타일로 변경)";
        }
    };

    const handleAnglePresetClick = (label: string) => {
        const promptParts = prompt.split(',').map(p => p.trim()).filter(Boolean);
        const labelIndex = promptParts.indexOf(label);

        if (labelIndex > -1) {
            promptParts.splice(labelIndex, 1);
        } else {
            promptParts.push(label);
        }
        onPromptChange(promptParts.join(', '));
    };

    const sharedPromptUI = () => (
         <Section title="프롬프트">
                <div className="relative">
                    <textarea
                        value={prompt}
                        onChange={(e) => onPromptChange(e.target.value)}
                        placeholder={getPromptPlaceholder()}
                        className="w-full h-28 p-3 bg-slate-700 rounded-md placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
                    />
                    <div className="absolute bottom-2 right-2 flex space-x-1">
                        <button onClick={onGetSuggestion} disabled={isPromptLoading} className="p-1.5 bg-slate-600 rounded-md hover:bg-slate-500 disabled:opacity-50" aria-label="Enhance prompt"><SparklesIcon className="w-4 h-4" /></button>
                        <button onClick={onTranslate} disabled={isPromptLoading} className="p-1.5 bg-slate-600 rounded-md hover:bg-slate-500 disabled:opacity-50" aria-label="Translate prompt"><TranslateIcon className="w-4 h-4" /></button>
                    </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                    <label htmlFor="negative-prompt-toggle">부정적 프롬프트</label>
                    <button onClick={() => onShowNegativePromptChange(s => !s)} className={`px-2 py-0.5 rounded-full text-xs ${showNegativePrompt ? 'bg-sky-600 text-white' : 'bg-slate-600'}`}>
                        {showNegativePrompt ? 'ON' : 'OFF'}
                    </button>
                </div>
                {showNegativePrompt && (
                    <textarea value={negativePrompt} onChange={(e) => onNegativePromptChange(e.target.value)} placeholder="원하지 않는 요소를 설명해주세요..." className="w-full h-20 p-3 bg-slate-700 rounded-md placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"/>
                )}
        </Section>
    );

    const standardEditUI = (
      <>
        <Section title="원본 이미지">
            <ImageUploadBox
                size="large"
                onImageUpload={(file) => onImageUpload(file, 'main')}
                image={uploadedImages.main}
                label="여기에 편집할 이미지를 올려주세요"
            />
        </Section>
        
        {uploadedImages.main && (
            <Section title="마스킹 도구">
                <div className="bg-slate-700/50 p-3 rounded-lg space-y-4">
                    <div className="flex items-center gap-2">
                        <button 
                            onClick={() => onMaskingToolChange('brush')}
                            className={`p-2 rounded-md transition-colors w-full flex items-center justify-center gap-2 text-sm ${maskingTool === 'brush' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                            aria-label="Masking Brush"
                        >
                            <BrushIcon className="w-5 h-5" /> 브러시
                        </button>
                        <button 
                            onClick={() => onMaskingToolChange('eraser')}
                             className={`p-2 rounded-md transition-colors w-full flex items-center justify-center gap-2 text-sm ${maskingTool === 'eraser' ? 'bg-sky-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                             aria-label="Masking Eraser"
                        >
                            <EraserIcon className="w-5 h-5" /> 지우개
                        </button>
                    </div>
                    <div className="flex items-center gap-3">
                        <label htmlFor="brush-size" className="text-sm font-medium text-slate-300 whitespace-nowrap">크기:</label>
                        <input
                            id="brush-size"
                            type="range"
                            min="5"
                            max="100"
                            value={brushSize}
                            onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                            className="w-full h-2 bg-slate-600 rounded-lg appearance-none cursor-pointer"
                            aria-label="Brush Size"
                        />
                    </div>
                    <button
                        onClick={onClearMask}
                        className="w-full p-2 rounded-md bg-slate-700 hover:bg-red-500/80 transition-colors flex items-center justify-center gap-2 text-sm"
                        aria-label="Clear Mask"
                    >
                        <TrashIcon className="w-5 h-5" /> 마스크 지우기
                    </button>
                </div>
            </Section>
        )}
        
        <Section title="참조 이미지 (선택)">
            <ImageUploadBox 
                onImageUpload={(file) => onImageUpload(file, 'ref1')} 
                image={uploadedImages.ref1} 
                label="의상, 얼굴, 배경 등을 바꿀 때 사용"
            />
        </Section>

        <Section title="포즈 참조 (선택)">
            <PoseInput 
                poseImage={poseImage} 
                onPoseImageChange={onPoseImageChange} 
                poseImageSource={poseImageSource}
                onPoseImageSourceChange={onPoseImageSourceChange}
            />
        </Section>
        
        <Section title="이미지 스타일">
            <div className="grid grid-cols-3 gap-2">
                {STYLE_OPTIONS.map(s => <OptionButton key={s.key} active={selectedStyle === s.key} onClick={() => onStyleChange(s.key)}>{s.label}</OptionButton>)}
            </div>
        </Section>

        <Section title="이미지 비율">
            <div className="grid grid-cols-5 gap-2">
                {RATIO_OPTIONS.map(r => (
                    <OptionButton 
                        key={r.key} 
                        active={selectedRatio === r.key} 
                        onClick={() => onRatioChange(r.key)}
                    >
                        {r.label}
                    </OptionButton>
                ))}
            </div>
        </Section>

        <Section title="앵글 프리셋">
            <div className="flex flex-wrap gap-2">
                {ANGLE_PRESET_OPTIONS.map(opt => (
                    <button
                        key={opt.key}
                        onClick={() => handleAnglePresetClick(opt.label)}
                        className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                            prompt.split(',').map(p => p.trim()).includes(opt.label)
                                ? 'bg-sky-600 text-white'
                                : 'bg-slate-700 hover:bg-slate-600'
                        }`}
                    >
                        {opt.label}
                    </button>
                ))}
            </div>
        </Section>

        {sharedPromptUI()}
      </>
    );

    const composeUI = (
        <>
         <Section title="멀티 합성 요소">
            <div className="grid grid-cols-2 gap-4">
                <ImageUploadBox onImageUpload={(f) => onCompositionImageUpload(f, 'background')} image={compositionImages.background} label="배경" />
                <ImageUploadBox onImageUpload={(f) => onCompositionImageUpload(f, 'person')} image={compositionImages.person} label="인물" />
                <ImageUploadBox onImageUpload={(f) => onCompositionImageUpload(f, 'clothing')} image={compositionImages.clothing} label="의상" />
                <ImageUploadBox onImageUpload={(f) => onCompositionImageUpload(f, 'product')} image={compositionImages.product} label="소품" />
            </div>
             <div className="space-y-3 mt-4">
                <h3 className="text-xs font-medium text-slate-300">포즈</h3>
                <PoseInput 
                    poseImage={compositionImages.pose}
                    onPoseImageChange={(file) => onCompositionImageChange(file, 'pose')}
                    poseImageSource={poseImageSource}
                    onPoseImageSourceChange={onPoseImageSourceChange}
                />
             </div>
        </Section>
        <Section title="이미지 스타일">
            <div className="grid grid-cols-3 gap-2">
                {STYLE_OPTIONS.map(s => <OptionButton key={s.key} active={selectedStyle === s.key} onClick={() => onStyleChange(s.key)}>{s.label}</OptionButton>)}
            </div>
        </Section>
        {sharedPromptUI()}
        </>
    );

    return (
        <aside className="bg-slate-800 flex flex-col h-full lg:rounded-l-lg border-r border-slate-700/50">
            <header className="p-4 border-b border-slate-700/50">
                <h1 className="text-xl font-bold text-center">🍌 야미's 바나나 ai</h1>
            </header>

            <div className="flex-1 p-4 space-y-6 overflow-y-auto sidebar-content">
                <Section title="편집 모드">
                    <div className="flex bg-slate-700 rounded-md p-1">
                        <button 
                            onClick={() => onToolChange('')} 
                            className={`w-1/2 py-2 text-sm font-semibold rounded ${selectedTool !== 'Compose' ? 'bg-sky-600 text-white' : 'hover:bg-slate-600/50 transition-colors'}`}
                        >
                            이미지 편집
                        </button>
                        <button 
                            onClick={() => onToolChange('Compose')} 
                            className={`w-1/2 py-2 text-sm font-semibold rounded ${selectedTool === 'Compose' ? 'bg-sky-600 text-white' : 'hover:bg-slate-600/50 transition-colors'}`}
                        >
                            멀티 합성
                        </button>
                    </div>
                </Section>

                {selectedTool === 'Compose' ? composeUI : standardEditUI}
                
            </div>

            <footer className="p-4 border-t border-slate-700/50">
                <div className="flex items-center space-x-2 mb-3">
                    <label htmlFor="num-images" className="text-sm font-medium text-slate-300 whitespace-nowrap">생성 개수:</label>
                    <input
                        id="num-images"
                        type="range"
                        min="1"
                        max="4"
                        value={numberOfImages}
                        onChange={(e) => onNumberOfImagesChange(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                    <span className="text-sm font-bold w-4 text-center">{numberOfImages}</span>
                </div>

                <button
                    onClick={onGenerate}
                    disabled={isLoading}
                    className="w-full py-3 bg-gradient-to-r from-purple-500 to-sky-500 text-white font-bold text-lg rounded-lg hover:from-purple-600 hover:to-sky-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait flex items-center justify-center"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            생성 중...
                        </>
                    ) : '생성하기'}
                </button>
            </footer>
        </aside>
    );
};

export default Sidebar;