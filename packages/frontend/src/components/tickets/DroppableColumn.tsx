import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface DroppableColumnProps {
  id: string;
  title: string;
  count: number;
  items: number[];
  children: React.ReactNode;
}

export default function DroppableColumn({ id, title, count, items, children }: DroppableColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: id,
  });

  return (
    <SortableContext
      id={id}
      items={items}
      strategy={verticalListSortingStrategy}
    >
      <Card
        ref={setNodeRef}
        className={`transition-colors ${isOver ? 'ring-2 ring-blue-500 bg-blue-50' : ''}`}
      >
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>{title}</span>
            <span className="text-sm font-normal text-muted-foreground">{count}</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 min-h-[200px]">
          {children}
        </CardContent>
      </Card>
    </SortableContext>
  );
}
