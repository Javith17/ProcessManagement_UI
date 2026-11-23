import * as React from 'react';
// react-grid-layout's types are exposed via `export = ReactGridLayout` + a merged namespace,
// so WidthProvider/Layout are accessed as properties of the default import rather than named imports.
import * as RGL from 'react-grid-layout';

type Layout = RGL.Layout;
const ReactGridLayout = RGL.WidthProvider<RGL.ReactGridLayoutProps>(RGL as any);

export const GRID_COLS = 12;
export const GRID_ROW_HEIGHT = 40;

export type CustomDashboardGridItem = { id: string; widgetKey: string; x: number; y: number; w: number; h: number };

interface CustomDashboardGridProps {
    items: CustomDashboardGridItem[];
    editable?: boolean;
    onLayoutChange?: (items: CustomDashboardGridItem[]) => void;
    renderItem: (item: CustomDashboardGridItem) => React.ReactNode;
    cols?: number;
    rowHeight?: number;
}

// Shared grid config so the builder canvas (editable) and the read-only Operations Dashboard
// renderer (non-editable) always lay items out identically.
export default function CustomDashboardGrid({
    items, editable = false, onLayoutChange, renderItem, cols = GRID_COLS, rowHeight = GRID_ROW_HEIGHT,
}: CustomDashboardGridProps) {
    const layout: Layout[] = items.map((it) => ({ i: it.id, x: it.x, y: it.y, w: it.w, h: it.h }));

    return (
        <ReactGridLayout
            className="layout"
            layout={layout}
            cols={cols}
            rowHeight={rowHeight}
            isDraggable={editable}
            isResizable={editable}
            compactType="vertical"
            onLayoutChange={(newLayout: Layout[]) => {
                if (!onLayoutChange) return;
                onLayoutChange(items.map((it) => {
                    const match = newLayout.find((l) => l.i === it.id);
                    return match ? { ...it, x: match.x, y: match.y, w: match.w, h: match.h } : it;
                }));
            }}
        >
            {items.map((it) => (
                <div key={it.id}>{renderItem(it)}</div>
            ))}
        </ReactGridLayout>
    );
}
