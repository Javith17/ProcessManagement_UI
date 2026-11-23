import * as React from 'react';

export type WidgetCategory = 'Stats' | 'Charts' | 'Progress' | 'Tables';

export type WidgetSize = { w: number; h: number };

export type WidgetDef = {
    key: string;
    label: string;
    category: WidgetCategory;
    defaultSize: WidgetSize;
    minSize: WidgetSize;
    Component: React.ComponentType;
};
