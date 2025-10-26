export type Story = {
  id: string;
  title?: string;
  content: string;
  authorName: string;
  createdAt: number; // epoch ms
  likes: number;
  dateKey: string; // yyyy-mm-dd ties to the daily setting
};

export interface TikZElement {
  id: string
  name: string
  type: 'circle' | 'rect' | 'line' | 'polyline' | 'text' | 'ellipse' | 'polygon' | 'node' | 'edge' | 'tree' | 'matrix' | 'selfloop' | 'axis2d' | 'axis3d' | 'grid' | 'brace'
  x: number
  y: number
  properties: Record<string, any>
}


