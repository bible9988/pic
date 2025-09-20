import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import MainArea from './components/MainArea';
import Modal from './components/Modal';
import { generateImage, removeBackground, enhanceImage, getPromptSuggestion, translateToEnglish } from './services/geminiService';
import { resizeImage, dataUrlToImageFile } from './utils/imageUtils';
import type { ImageFile, UploadType, Ratio, Tool, Style, CompositionSlot, PoseImageSource } from './types';
import { RATIO_OPTIONS } from './constants';
import { MaskingTool } from './components/MaskingToolbar';


const getStyleDescription = (style: Style): string => {
    switch (style) {
        case 'cinematic': return "a cinematic style (photorealistic, high-contrast lighting, film grain, dramatic mood)";
        case 'monochrome': return "a monochrome style (black and white)";
        case 'animation': return "a vibrant, high-quality Japanese anime style. The image must have clean, sharp line art, vibrant and cel-shaded colors, and expressive, large eyes typical of the anime aesthetic. It must not be a 3D render or photorealistic.";
        case 'pixel': return "a highly technical pixel art style. This is a technical rendering, not a creative interpretation. The image MUST be composed exclusively of a grid of hard-edged, square pixels. Any form of anti-aliasing, smooth lines, or color gradients is strictly forbidden and constitutes a failure of the task. The final output must look like authentic 16-bit retro video game art.";
        case 'sketch': return "a detailed, fine-art pencil sketch style. The final image must look like it was hand-drawn with graphite pencils, featuring clear hatching, cross-hatching for shading, and distinct outlines. It must not be a color image.";
        default: return "";
    }
};

const App: React.FC = () => {
    const [uploadedImages, setUploadedImages] = useState<Record<UploadType, ImageFile | null>>({
        main: null, ref1: null,
    });
    const [originalMainImage, setOriginalMainImage] = useState<ImageFile | null>(null);
    const [compositionImages, setCompositionImages] = useState<Record<CompositionSlot, ImageFile | null>>({
        background: null, person: null, clothing: null, product: null, pose: null,
    });
    const [prompt, setPrompt] = useState<string>('');
    const [negativePrompt, setNegativePrompt] = useState<string>('');
    const [showNegativePrompt, setShowNegativePrompt] = useState<boolean>(false);
    const [poseImage, setPoseImage] = useState<ImageFile | null>(null);
    const [poseImageSource, setPoseImageSource] = useState<PoseImageSource>('upload');
    const [maskImage, setMaskImage] = useState<ImageFile | null>(null);
    
    const [selectedStyle, setSelectedStyle] = useState<Style>('default');
    const [selectedRatio, setSelectedRatio] = useState<Ratio>('1:1');
    const [selectedTool, setSelectedTool] = useState<Tool>('');
    const [numberOfImages, setNumberOfImages] = useState<number>(1);
    
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isPromptLoading, setIsPromptLoading] = useState<boolean>(false);
    const [maskingTool, setMaskingTool] = useState<MaskingTool>('brush');
    const [brushSize, setBrushSize] = useState(30);
    const [modal, setModal] = useState<{ isOpen: boolean; message: string }>({ isOpen: false, message: '' });
    
    const [history, setHistory] = useState<string[]>([]);
    const [generatedImages, setGeneratedImages] = useState<{ id: string, src: string }[]>([]);
    const [activeImageSrc, setActiveImageSrc] = useState<string | null>(null);
    const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
    const [mainImageRatio, setMainImageRatio] = useState<number | null>(null);

    const canvasRef = useRef<HTMLCanvasElement>(null);
    const showMessage = (message: string) => setModal({ isOpen: true, message });

    const saveToHistory = useCallback(() => {
        if (!activeImageSrc) return;
        setHistory(prev => {
            if (prev.length > 0 && prev[prev.length - 1] === activeImageSrc) {
                return prev;
            }
            const newHistory = [...prev, activeImageSrc];
            if (newHistory.length > 10) newHistory.shift();
            return newHistory;
        });
    }, [activeImageSrc]);

    useEffect(() => {
        if (activeImageSrc) {
            const img = new Image();
            img.onload = () => {
                setLoadedImage(img);
                saveToHistory();
            };
            img.onerror = () => showMessage('이미지를 불러오는 데 실패했습니다.');
            img.src = activeImageSrc;
        } else {
            setLoadedImage(null);
        }
    }, [activeImageSrc, saveToHistory]);
    
    const handleImageUpload = async (file: File, type: UploadType) => {
        try {
            setIsLoading(true);
            const imageFile = await resizeImage(file);
            const dataUrl = `data:${imageFile.mimeType};base64,${imageFile.data}`;

            if (type === 'main') {
                setOriginalMainImage(imageFile);
                setUploadedImages({ main: imageFile, ref1: null });
                setGeneratedImages([]);
                setActiveImageSrc(dataUrl);
                setHistory([dataUrl]);
                setMaskImage(null);
                
                const img = new Image();
                img.onload = () => {
                    const ratioValue = img.width / img.height;
                    setMainImageRatio(ratioValue);

                    const ratios = RATIO_OPTIONS.map(r => {
                        const [w, h] = r.key.split(':').map(Number);
                        return { ...r, value: w / h };
                    });
                    const closest = ratios.reduce((prev, curr) => 
                        Math.abs(curr.value - ratioValue) < Math.abs(prev.value - ratioValue) ? curr : prev
                    );
                    setSelectedRatio(closest.key);
                };
                img.src = dataUrl;
            } else {
                setUploadedImages(prev => ({ ...prev, [type]: imageFile }));
            }
        } catch (error) {
            if (error instanceof Error) showMessage(`이미지 처리 오류: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCompositionImageUpload = async (file: File, slot: CompositionSlot) => {
        try {
            setIsLoading(true);
            const imageFile = await resizeImage(file);
            setCompositionImages(prev => ({ ...prev, [slot]: imageFile }));
        } catch (error) {
            if (error instanceof Error) showMessage(`이미지 처리 오류: ${error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = useCallback(() => {
        setUploadedImages({ main: null, ref1: null });
        setOriginalMainImage(null);
        setCompositionImages({ background: null, person: null, clothing: null, product: null, pose: null });
        setPrompt('');
        setNegativePrompt('');
        setShowNegativePrompt(false);
        setPoseImage(null);
        setMaskImage(null);
        setSelectedStyle('default');
        setSelectedRatio('1:1');
        setSelectedTool('');
        setNumberOfImages(1);
        setHistory([]);
        setGeneratedImages([]);
        setActiveImageSrc(null);
        setMainImageRatio(null);
    }, []);

    const handleUndo = useCallback(() => {
        if (history.length < 2) return;
        const newHistory = [...history];
        newHistory.pop();
        const previousSrc = newHistory[newHistory.length - 1];
        setHistory(newHistory);
        setActiveImageSrc(previousSrc);
    }, [history]);

    const handleSelectImage = (src: string) => {
        setActiveImageSrc(src);
    };

    const handleSetAsMainImage = useCallback((src: string) => {
        const imageFile = dataUrlToImageFile(src);
        if (imageFile) {
            setOriginalMainImage(imageFile);
            setUploadedImages(prev => ({ ...prev, main: imageFile }));
            setActiveImageSrc(src);
            setGeneratedImages([]);
            setHistory([src]);
            setMaskImage(null);
            
            const img = new Image();
            img.onload = () => {
                setMainImageRatio(img.width / img.height);
            };
            img.src = src;
        }
    }, []);

    const handleApiCall = async (apiCall: () => Promise<string>, loadingSetter: React.Dispatch<React.SetStateAction<boolean>>) => {
        loadingSetter(true);
        try {
            const resultBase64 = await apiCall();
            const newSrc = `data:image/png;base64,${resultBase64}`;
            const newImage = { id: `gen-${Date.now()}`, src: newSrc };
            
            setGeneratedImages(prev => [...prev, newImage]);
            setActiveImageSrc(newSrc);
        } catch (error) {
            if (error instanceof Error) {
                showMessage(`오류가 발생했습니다: ${error.message}`);
            } else {
                showMessage('알 수 없는 오류가 발생했습니다.');
            }
        } finally {
            loadingSetter(false);
        }
    };

    const handleGetSuggestion = useCallback(async () => {
        if (!prompt) return;
        setIsPromptLoading(true);
        try {
            const suggestion = await getPromptSuggestion(prompt);
            setPrompt(suggestion);
        } catch (error) {
            if (error instanceof Error) showMessage(`제안 생성 실패: ${error.message}`);
        } finally {
            setIsPromptLoading(false);
        }
    }, [prompt]);

    const handleTranslate = useCallback(async () => {
        if (!prompt) return;
        setIsPromptLoading(true);
        try {
            const translated = await translateToEnglish(prompt);
            setPrompt(translated);
        } catch (error) {
            if (error instanceof Error) showMessage(`번역 실패: ${error.message}`);
        } finally {
            setIsPromptLoading(false);
        }
    }, [prompt]);

    const handleRemoveBackground = useCallback(() => {
        const imageToProcess = uploadedImages.main;
        if (!imageToProcess) {
            showMessage('먼저 메인 이미지를 업로드해주세요.');
            return;
        }
        handleApiCall(() => removeBackground(imageToProcess), setIsLoading);
    }, [uploadedImages.main]);



    const handleEnhanceImage = useCallback(() => {
        const imageToProcess = uploadedImages.main;
        if (!imageToProcess) {
            showMessage('먼저 메인 이미지를 업로드해주세요.');
            return;
        }
        handleApiCall(() => enhanceImage(imageToProcess), setIsLoading);
    }, [uploadedImages.main]);

    const buildCentralizedPrompt = useCallback((baseInstruction: string, promptAlreadyIncluded = false): string => {
        let finalPrompt = baseInstruction;

        if (uploadedImages.main) {
            finalPrompt += `\n\n**Constraint:** The final image's aspect ratio MUST be ${selectedRatio}. If the source image has a different aspect ratio, you must intelligently crop, expand, or re-render the scene to fit the new aspect ratio while preserving the key subjects and composition from the original image.`;
        }
    
        const styleDesc = getStyleDescription(selectedStyle);
        if (styleDesc) finalPrompt += `\n\n**Final Style:** The final image must be in ${styleDesc}.`;
        
        if (prompt && !promptAlreadyIncluded) {
            finalPrompt += `\n\n**Additional Instructions:** User request: "${prompt}".`;
        }
        
        if (negativePrompt) {
            finalPrompt += `\n\n**Avoid:** Negative prompt: "${negativePrompt}".`;
        }
        return finalPrompt;
    }, [
        prompt,
        negativePrompt,
        selectedStyle,
        uploadedImages.main,
        selectedRatio,
    ]);
    
    const handleGenerate = useCallback(async () => {
        let finalPrompt = '';
        let imagesToUse: (ImageFile | null)[] = [];
        let promptAlreadyIncluded = false;
        
        setIsLoading(true);
        try {
            if (selectedTool === 'Compose') {
                const assetOrder: CompositionSlot[] = ['background', 'pose', 'person', 'clothing', 'product'];
                const providedAssets: { slot: CompositionSlot, file: ImageFile }[] = assetOrder
                    .map(slot => ({ slot, file: compositionImages[slot] }))
                    .filter((asset): asset is { slot: CompositionSlot, file: ImageFile } => asset.file !== null);

                if (providedAssets.length === 0) throw new Error('합성할 이미지를 하나 이상 추가해주세요.');

                imagesToUse = providedAssets.map(a => a.file);

                let instruction = `**Objective:** Execute a multi-layer image composition by following a strict pipeline. This is a technical assembly task. Each provided image has a specific, non-negotiable role.\n**Pipeline Execution:** You MUST process the steps in the exact order given. The output of one step is the input for the next.`;
                let step = 1;

                for (const asset of providedAssets) {
                    instruction += `\n\n**Step ${step++}: ${asset.slot.toUpperCase()} Layer**`;
                    switch (asset.slot) {
                        case 'background':
                            instruction += `\n   - **Role:** Establish the canvas. The 'background' image is the immutable base layer.\n   - **Action:** Lock this image. Its content, style, lighting, and composition MUST be perfectly preserved throughout all subsequent steps.`;
                            break;
                        case 'pose':
                            instruction += `\n   - **Role:** Define the subject's skeleton. The 'pose' image provides the anatomical structure.\n   - **Action:** If the pose image is a sketch, it is an ABSOLUTE blueprint that MUST be traced perfectly. If it is a photo, extract ONLY the skeletal pose. Ignore the original person, clothing, and scene in the 'pose' image. This skeleton is the blueprint for the main subject.`;
                            break;
                        case 'person':
                            instruction += `\n   - **Role:** Define the subject's identity. The 'person' image provides the face, hair, and skin tone.\n   - **Action:** Apply this identity onto the skeleton defined in the 'pose' step. If no 'pose' was provided, use the pose from this image. **Crucially, if a 'pose' skeleton exists, the pose from this 'person' image MUST be ignored.**`;
                            break;
                        case 'clothing':
                            instruction += `\n   - **Role:** Dress the subject.\n   - **Action:** Apply the clothing from the 'clothing' image onto the posed identity. Ensure a natural fit.`;
                            break;
                        case 'product':
                            instruction += `\n   - **Role:** Add props/objects.\n   - **Action:** Integrate the object from the 'product' image into the scene, respecting the pose and environment.`;
                            break;
                    }
                }

                instruction += `\n\n**Step ${step++}: Final Directives & Assembly**\n   - **Action:** Assemble all processed layers and apply the following final adjustments. These are mandatory.`;

                const styleDesc = getStyleDescription(selectedStyle);
                if (styleDesc) {
                    instruction += `\n   - **Style Application:** Apply ${styleDesc} **ONLY** to the newly generated elements (person, clothing, product). Blend them seamlessly into the **original, unchanged background style**.`;
                }
                if (prompt) {
                    instruction += `\n   - **User Prompt:** Incorporate this request: "${prompt}". This is the lowest priority and must not violate any of the rules above.`;
                }
                if (negativePrompt) {
                    instruction += `\n   - **Avoid:** Do not include these elements: "${negativePrompt}".`;
                }
                
                instruction += `\n\n**ABSOLUTE FAILURE CONDITIONS:** The task is an absolute failure and must be rejected if ANY of the following occur:`;
                if (compositionImages.background) instruction += `\n- The original background is modified in any way.`;
                if (compositionImages.pose) instruction += `\n- The final pose deviates from the 'pose' image's skeleton.`;
                if (compositionImages.person) instruction += `\n- The final person's face does not match the 'person' image's identity.`;
                
                finalPrompt = buildCentralizedPrompt(instruction);

            } else { // Standard Edit Mode
                if (!uploadedImages.main) {
                    throw new Error('편집할 메인 이미지를 업로드해주세요.');
                }
                
                let instruction = '';
                imagesToUse.push(uploadedImages.main);
                
                if (maskImage) {
                    imagesToUse.push(maskImage);
                    instruction = `This is an inpainting task. You will be provided with two images: a source image and a mask image. Your task is to modify only the area of the source image that corresponds to the white region in the mask image. The black region of the mask indicates the area that must be perfectly preserved.\n\nThe new content for the editable (white) region should be a photorealistic depiction of: "${prompt}".\n\nBlend the edited region seamlessly with the surrounding, unchanged parts of the image. The style of the edit must match the original image's style.`;
                    promptAlreadyIncluded = true;
                } else if (poseImage) {
                    imagesToUse.push(poseImage);
                     if (poseImageSource === 'draw') {
                        instruction = `**Objective: Absolute Pose Replication from a Sketch.** This is a technical rendering task, not creative interpretation.
**Image Roles:**
- **Source Image (1st):** Contains the subject and background. PRESERVE the subject's identity (face, clothes) and the ENTIRE background without ANY changes.
- **Sketch (2nd):** A hand-drawn stick figure. This is the DEFINITIVE SKELETON.
**Execution:** The final pose MUST be a direct, literal trace of the stick-figure sketch. The sketch is the SOLE authority on the pose. Preserve everything else from the source image.
**FAILURE:** The task is a complete failure if the output pose does not perfectly and exactly match the provided sketch.`;
                    } else {
                        instruction = `**Objective:** Execute a precise pose transfer from a reference photograph.
**Image Roles:**
- **Source Image (First Image):** Contains the subject's identity (face, hair), clothing, and the entire background. These elements are LOCKED and must be preserved.
- **Pose Reference (Second Image):** A photograph containing the target skeletal pose.
**CORE INSTRUCTIONS:** Extract ONLY the skeletal structure from the Pose Reference. Re-render the subject from the Source Image, with their original clothes and background, but conforming perfectly to the new pose.
**NON-NEGOTIABLE RULES:** DO NOT change the person's identity, clothing, or background. The final pose MUST match the Pose Reference perfectly.`;
                    }
                } else if (uploadedImages.ref1) {
                     imagesToUse.push(uploadedImages.ref1);
                     instruction = `**Objective:** Execute a reference-based image edit. This is a technical task requiring precise interpretation of image roles.

**Image Roles:**
- **Source Image (1st image provided):** This is the primary image to be modified. Its core composition and subject pose MUST be preserved unless explicitly told otherwise.
- **Reference Image (2nd image provided):** This image is a strong visual guide for style, subject, or specific content. It is NOT the final output.

**Execution Protocol:**
1.  Analyze the user's prompt to understand HOW to use the **Reference Image**.
2.  Apply the requested change to the **Source Image**.
    - If the prompt is "change clothes", use the clothing style from the **Reference Image**.
    - If "change background", use the background from the **Reference Image**.
    - If "swap face", use the face from the **Reference Image**.
    - If the prompt is vague (e.g., "make it more cinematic"), use the **Reference Image** for overall style and mood inspiration.
3.  The final output MUST be a modified version of the **Source Image**, not a copy of the Reference Image.

**ABSOLUTE FAILURE CONDITION:** The task fails if the Reference Image is ignored or if the final output does not resemble the Source Image's original composition and pose (unless the prompt specifically requested a pose change).`;
                } else {
                    instruction = `**Objective:** Edit the provided image based on the user's request.
**Instruction:** Use the user's prompt to guide the modification of the image.`;
                }
                
                finalPrompt = buildCentralizedPrompt(instruction, promptAlreadyIncluded);
            }
            
            if (!finalPrompt) {
                 throw new Error('프롬프트를 생성하는 데 실패했습니다.');
            }
            
            const generationPromises: Promise<string>[] = [];
            for (let i = 0; i < numberOfImages; i++) {
                const finalPromptWithSeed = `${finalPrompt}\n\nInternal Seed: ${Math.random()}`;
                generationPromises.push(generateImage(finalPromptWithSeed, imagesToUse));
            }

            const results = await Promise.all(generationPromises);

            const newImages = results.map(resultBase64 => ({
                 id: `gen-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                 src: `data:image/png;base64,${resultBase64}`
            }));

            if (newImages.length > 0) {
                const firstNewImageSrc = newImages[0].src;
                setGeneratedImages(prev => [...prev, ...newImages]);
                setActiveImageSrc(firstNewImageSrc);
            }

        } catch (error) {
            if (error instanceof Error) {
                showMessage(`생성 오류: ${error.message}`);
            } else {
                showMessage('알 수 없는 오류가 발생했습니다.');
            }
        } finally {
            setIsLoading(false);
        }
    }, [
        prompt,
        negativePrompt,
        uploadedImages,
        compositionImages,
        selectedTool,
        poseImage,
        poseImageSource,
        selectedStyle,
        selectedRatio,
        numberOfImages,
        buildCentralizedPrompt,
        maskImage,
    ]);

    const galleryImages = useMemo(() => {
        const images = [];
        if (originalMainImage) {
            const originalSrc = `data:${originalMainImage.mimeType};base64,${originalMainImage.data}`;
            images.push({ id: 'original', src: originalSrc });
        }
        return [...images, ...generatedImages];
    }, [originalMainImage, generatedImages]);

    const mainImageSrc = useMemo(() => {
        if (!uploadedImages.main) return null;
        return `data:${uploadedImages.main.mimeType};base64,${uploadedImages.main.data}`;
    }, [uploadedImages.main]);

    const handleClearMask = useCallback(() => {
        setMaskImage(null);
    }, []);

    return (
        <div className="flex flex-col lg:flex-row h-screen text-slate-200 bg-slate-900">
            <div className="lg:w-[400px] xl:w-[450px] flex-shrink-0 h-1/2 lg:h-full overflow-hidden">
                 <Sidebar
                    numberOfImages={numberOfImages}
                    onNumberOfImagesChange={setNumberOfImages}
                    uploadedImages={uploadedImages}
                    onImageUpload={handleImageUpload}
                    compositionImages={compositionImages}
                    onCompositionImageUpload={handleCompositionImageUpload}
                    onCompositionImageChange={(image, slot) => setCompositionImages(prev => ({...prev, [slot]: image}))}
                    prompt={prompt}
                    onPromptChange={setPrompt}
                    negativePrompt={negativePrompt}
                    onNegativePromptChange={setNegativePrompt}
                    showNegativePrompt={showNegativePrompt}
                    onShowNegativePromptChange={setShowNegativePrompt}
                    poseImage={poseImage}
                    onPoseImageChange={setPoseImage}
                    poseImageSource={poseImageSource}
                    onPoseImageSourceChange={setPoseImageSource}
                    onGenerate={handleGenerate}
                    isLoading={isLoading}
                    isPromptLoading={isPromptLoading}
                    onGetSuggestion={handleGetSuggestion}
                    onTranslate={handleTranslate}
                    selectedStyle={selectedStyle}
                    onStyleChange={setSelectedStyle}
                    selectedRatio={selectedRatio}
                    onRatioChange={setSelectedRatio}
                    selectedTool={selectedTool}
                    onToolChange={setSelectedTool}
                    onRemoveBackground={handleRemoveBackground}
                    onEnhanceImage={handleEnhanceImage}
                    canvasRef={canvasRef}
                    onReset={handleReset}
                    maskingTool={maskingTool}
                    onMaskingToolChange={setMaskingTool}
                    brushSize={brushSize}
                    onBrushSizeChange={setBrushSize}
                    onClearMask={handleClearMask}
                    maskImage={maskImage}
                 />
            </div>
           
            <MainArea
                ref={canvasRef}
                selectedTool={selectedTool}
                activeImage={loadedImage}
                mainImageRatio={mainImageRatio}
                onReset={handleReset}
                onUndo={handleUndo}
                galleryImages={galleryImages}
                activeImageSrc={activeImageSrc}
                onSelectImage={handleSelectImage}
                onSetAsMainImage={handleSetAsMainImage}
                onMaskChange={setMaskImage}
                maskImage={maskImage}
                mainImageSrc={mainImageSrc}
                maskingTool={maskingTool}
                brushSize={brushSize}
            />

            <Modal
                isOpen={modal.isOpen}
                message={modal.message}
                onClose={() => setModal({ isOpen: false, message: '' })}
            />
        </div>
    );
};

export default App;