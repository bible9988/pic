import type { Ratio, Tool, Style, AnglePreset } from './types';
import ComposeIcon from './components/icons/ComposeIcon';

export const RATIO_OPTIONS: { key: Ratio, label: string }[] = [
    { key: '16:9', label: '16:9' },
    { key: '9:16', label: '9:16' },
    { key: '1:1', label: '1:1' },
    { key: '4:3', label: '4:3' },
    { key: '3:4', label: '3:4' },
];

export const STYLE_OPTIONS: { key: Style, label: string }[] = [
    { key: 'default', label: '기본' },
    { key: 'monochrome', label: '흑백' },
    { key: 'cinematic', label: '시네마' },
    { key: 'animation', label: '애니메이션' },
    { key: 'pixel', label: '픽셀' },
    { key: 'sketch', label: '스케치' },
];

export const TOOL_OPTIONS: { key: Tool, label: string, icon: React.FC<{ className?: string }> }[] = [
    { key: 'Compose', label: '멀티 합성', icon: ComposeIcon },
];

export const ANGLE_PRESET_OPTIONS: { key: AnglePreset, label: string }[] = [
    { key: 'front', label: '정면' },
    { key: 'back', label: '후면' },
    { key: 'side', label: '측면' },
    { key: 'close_up', label: '클로즈업' },
    { key: 'extreme_close_up', label: '익스트림 클로즈업' },
    { key: 'long_shot', label: '롱샷' },
    { key: 'low_angle', label: '로우앵글' },
    { key: 'high_angle', label: '하이앵글' },
    { key: 'dutch_angle', label: '더치 앵글' },
    { key: 'pov', label: 'POV' },
    { key: 'medium_shot', label: '미디엄 샷' },
    { key: 'cowboy_shot', label: '카우보이 샷' },
    { key: 'full_shot', 'label': '풀샷' },
    { key: 'birds_eye', 'label': '버드아이 뷰' }
];
