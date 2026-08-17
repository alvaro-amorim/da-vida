import { Canvas, Fill, ImageFormat, Path, Skia, type SkPath, useCanvasRef } from '@shopify/react-native-skia';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';

export type DrawingTool = 'brush' | 'eraser';

type Stroke = {
  path: SkPath;
  color: string;
  width: number;
  tool: DrawingTool;
};

export type DrawingCanvasHandle = {
  clear: () => void;
  undo: () => void;
  makePngBase64: () => Promise<string | null>;
};

type DrawingCanvasProps = {
  color: string;
  width: number;
  tool: DrawingTool;
  disabled?: boolean;
  onHasContentChange: (hasContent: boolean) => void;
};

const CANVAS_COLOR = '#FFFFFF';

export const DrawingCanvas = forwardRef<DrawingCanvasHandle, DrawingCanvasProps>(function DrawingCanvas(
  { color, width, tool, disabled = false, onHasContentChange },
  ref,
) {
  const canvasRef = useCanvasRef();
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const strokesRef = useRef<Stroke[]>([]);
  const [activeStroke, setActiveStroke] = useState<Stroke | null>(null);
  const activeStrokeRef = useRef<Stroke | null>(null);

  const finishStroke = useCallback(() => {
    const completedStroke = activeStrokeRef.current;
    if (!completedStroke) return;

    const next = [...strokesRef.current, completedStroke];
    strokesRef.current = next;
    setStrokes(next);
    onHasContentChange(next.length > 0);
    activeStrokeRef.current = null;
    setActiveStroke(null);
  }, [onHasContentChange]);

  const drawingGesture = useMemo(
    () =>
      Gesture.Pan()
        .minDistance(0)
        .maxPointers(1)
        .enabled(!disabled)
        .runOnJS(true)
        .onBegin((event) => {
          const path = Skia.Path.Make();
          path.moveTo(event.x, event.y);
          const nextStroke: Stroke = {
            path,
            color: tool === 'eraser' ? CANVAS_COLOR : color,
            width,
            tool,
          };
          activeStrokeRef.current = nextStroke;
          setActiveStroke(nextStroke);
        })
        .onUpdate((event) => {
          const current = activeStrokeRef.current;
          if (!current) return;

          current.path.lineTo(event.x, event.y);
          setActiveStroke({ ...current });
        })
        .onEnd(finishStroke)
        .onFinalize(finishStroke),
    [color, disabled, finishStroke, tool, width],
  );

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        activeStrokeRef.current = null;
        setActiveStroke(null);
        strokesRef.current = [];
        setStrokes([]);
        onHasContentChange(false);
      },
      undo: () => {
        activeStrokeRef.current = null;
        setActiveStroke(null);
        const next = strokesRef.current.slice(0, -1);
        strokesRef.current = next;
        setStrokes(next);
        onHasContentChange(next.length > 0);
      },
      makePngBase64: async () => {
        const image = await canvasRef.current?.makeImageSnapshotAsync();
        if (!image) return null;
        return image.encodeToBase64(ImageFormat.PNG, 100);
      },
    }),
    [canvasRef, onHasContentChange],
  );

  return (
    <GestureDetector gesture={drawingGesture}>
      <View style={styles.container} accessible accessibilityLabel="Área para desenhar com o dedo">
        <Canvas ref={canvasRef} style={styles.canvas}>
          <Fill color={CANVAS_COLOR} />
          {strokes.map((stroke, index) => (
            <Path
              key={index}
              path={stroke.path}
              color={stroke.color}
              style="stroke"
              strokeWidth={stroke.width}
              strokeCap="round"
              strokeJoin="round"
            />
          ))}
          {activeStroke ? (
            <Path
              path={activeStroke.path}
              color={activeStroke.color}
              style="stroke"
              strokeWidth={activeStroke.width}
              strokeCap="round"
              strokeJoin="round"
            />
          ) : null}
        </Canvas>
      </View>
    </GestureDetector>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    minHeight: 220,
    overflow: 'hidden',
    borderRadius: 24,
    backgroundColor: CANVAS_COLOR,
    borderWidth: 1,
    borderColor: '#E3DAF1',
    shadowColor: '#654995',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 7,
    elevation: 2,
  },
  canvas: { flex: 1 },
});
