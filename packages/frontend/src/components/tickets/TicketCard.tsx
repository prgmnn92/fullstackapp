import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Card } from '../ui/card';

interface User {
  id: number;
  username: string;
  email: string;
}

interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  assignedToId: number | null;
  assignedTo: User | null;
}

interface TicketCardProps {
  ticket: Ticket;
  onUpdate: () => void;
  onClick?: () => void;
  members: Array<{ id: number; username: string; email: string; role: string }>;
}

export default function TicketCard({ ticket, onUpdate, onClick, members }: TicketCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: ticket.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const priorityColors = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
  };

  return (
    <Card
      ref={setNodeRef}
      style={style}
      {...attributes}
      className="p-4 hover:shadow-md transition-shadow"
    >
      <div className="space-y-2">
        {/* Drag handle at the top */}
        <div className="flex items-start gap-2">
          <div
            {...listeners}
            className="cursor-move p-1 hover:bg-gray-100 rounded"
            title="Drag to move"
          >
            ⋮⋮
          </div>
          <div className="flex-1 cursor-pointer" onClick={onClick}>
            <h3 className="font-medium">{ticket.title}</h3>
            {ticket.description && (
              <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{ticket.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 ml-8">
          <span className={`text-xs px-2 py-1 rounded ${priorityColors[ticket.priority as keyof typeof priorityColors] || priorityColors.medium}`}>
            {ticket.priority}
          </span>
          {ticket.assignedTo && (
            <span className="text-xs bg-gray-100 px-2 py-1 rounded">
              {ticket.assignedTo.username}
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
