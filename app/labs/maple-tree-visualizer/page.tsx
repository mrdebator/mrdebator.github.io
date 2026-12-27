import { Toaster } from 'sonner';
import { MapleTreeVisualizer } from '@/components/labs/maple-tree-visualizer/maple-tree-visualizer';
import { createPageMetadata } from '@/lib/metadata';

export const metadata = createPageMetadata({
  title: 'Maple Tree Visualizer',
  description: 'Interactive Linux Kernel Maple Tree data structure and virtual memory visualizer',
  path: '/labs/maple-tree-visualizer/',
});

export default function MapleTreePage() {
  return (
    <div className="w-full h-screen pt-16 md:pt-20 flex flex-col bg-transparent overflow-hidden">
      <MapleTreeVisualizer />
      <Toaster theme="dark" position="bottom-right" richColors />
    </div>
  );
}
