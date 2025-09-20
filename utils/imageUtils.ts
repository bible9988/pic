import type { ImageFile } from '../types';

export const dataUrlToImageFile = (dataUrl: string): ImageFile | null => {
    const parts = dataUrl.split(',');
    if (parts.length !== 2) return null;
    const metaPart = parts[0];
    const dataPart = parts[1];
    
    const mimeMatch = metaPart.match(/:(.*?);/);
    if (!mimeMatch || mimeMatch.length < 2) return null;

    return {
        mimeType: mimeMatch[1],
        data: dataPart,
    };
};


export const resizeImage = (file: File, maxDimension: number = 1024): Promise<ImageFile> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            if (typeof event.target?.result !== 'string') {
                return reject(new Error("Failed to read file."));
            }

            const img = new Image();
            img.onload = () => {
                let { width, height } = img;

                if (width <= maxDimension && height <= maxDimension) {
                    // No resize needed, just convert to our format
                    const imageFile = dataUrlToImageFile(img.src);
                    if (imageFile) {
                        return resolve(imageFile);
                    } else {
                        return reject(new Error("Failed to process original image data URL."));
                    }
                }

                if (width > height) {
                    if (width > maxDimension) {
                        height = Math.round(height * (maxDimension / width));
                        width = maxDimension;
                    }
                } else {
                    if (height > maxDimension) {
                        width = Math.round(width * (maxDimension / height));
                        height = maxDimension;
                    }
                }

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error("Could not get canvas context."));
                }
                ctx.drawImage(img, 0, 0, width, height);

                // Use JPEG for better compression of photographic images
                const resizedDataUrl = canvas.toDataURL('image/jpeg', 0.9);
                
                const resizedImageFile = dataUrlToImageFile(resizedDataUrl);
                if (resizedImageFile) {
                    resolve(resizedImageFile);
                } else {
                    reject(new Error("Failed to process resized image data URL."));
                }
            };
            img.onerror = () => {
                reject(new Error("Failed to load image for resizing."));
            };
            img.src = event.target.result;
        };
        reader.onerror = () => {
            reject(new Error("File reading error."));
        };
        reader.readAsDataURL(file);
    });
};
