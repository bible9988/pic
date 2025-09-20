export interface ImageFile {
  mimeType: string;
  data: string; // base64 encoded
}

export type UploadType = 'main' | 'ref1';

export type Ratio = '16:9' | '4:3' | '1:1' | '3:4' | '9:16';

export type Tool = '' | 'Compose';

export type Style = 'default' | 'monochrome' | 'cinematic' | 'animation' | 'pixel' | 'sketch';

export type CompositionSlot = 'background' | 'person' | 'clothing' | 'product' | 'pose';

export type PoseImageSource = 'draw' | 'upload';

export type AnglePreset = 'front' | 'back' | 'side' | 'close_up' | 'extreme_close_up' | 'long_shot' | 'low_angle' | 'high_angle' | 'dutch_angle' | 'pov' | 'medium_shot' | 'cowboy_shot' | 'full_shot' | 'birds_eye';
