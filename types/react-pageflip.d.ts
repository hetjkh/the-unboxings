declare module 'react-pageflip' {
  import type { ComponentType, ReactNode, Ref } from 'react';

  type HTMLFlipBookProps = {
    children?: ReactNode;
    ref?: Ref<unknown>;
    width: number;
    height: number;
    size?: 'fixed' | 'stretch';
    minWidth?: number;
    maxWidth?: number;
    minHeight?: number;
    maxHeight?: number;
    drawShadow?: boolean;
    flippingTime?: number;
    usePortrait?: boolean;
    startZIndex?: number;
    autoSize?: boolean;
    maxShadowOpacity?: number;
    showCover?: boolean;
    mobileScrollSupport?: boolean;
    clickEventForward?: boolean;
    useMouseEvents?: boolean;
    swipeDistance?: number;
    showPageCorners?: boolean;
    disableFlipByClick?: boolean;
    className?: string;
    style?: React.CSSProperties;
    startPage?: number;
    onFlip?: (event: { data: number }) => void;
    onChangeOrientation?: (event: { data: string }) => void;
    onChangeState?: (event: { data: string }) => void;
    onInit?: (event: unknown) => void;
  };

  const HTMLFlipBook: ComponentType<HTMLFlipBookProps>;
  export default HTMLFlipBook;
}
