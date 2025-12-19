import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import api from '../lib/api';
import { Button } from '../components/ui/button';
import TicketCard from '../components/tickets/TicketCard';
import TicketForm from '../components/tickets/TicketForm';
import TicketDetailDialog from '../components/tickets/TicketDetailDialog';
import DroppableColumn from '../components/tickets/DroppableColumn';

interface User {
  id: number;
  email: string;
  username: string;
}

interface Ticket {
  id: number;
  title: string;
  description: string | null;
  status: 'todo' | 'in_progress' | 'done';
  priority: string;
  assignedToId: number | null;
  assignedTo: User | null;
  createdById: number;
  createdAt: string;
  updatedAt: string;
}

interface Board {
  id: number;
  name: string;
  description: string | null;
  members: Array<{ id: number; username: string; email: string; role: string }>;
  tickets: Ticket[];
}

export default function BoardView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState<Board | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showTicketForm, setShowTicketForm] = useState(false);
  const [activeTicket, setActiveTicket] = useState<Ticket | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  );

  useEffect(() => {
    loadBoard();
  }, [id]);

  const loadBoard = async () => {
    try {
      const response = await api.get(`/boards/${id}`);
      setBoard(response.data.board);
    } catch (error) {
      console.error('Failed to load board:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDragStart = (event: DragStartEvent) => {
    const ticket = board?.tickets.find(t => t.id === event.active.id);
    setActiveTicket(ticket || null);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTicket(null);

    if (!over || active.id === over.id) return;

    const newStatus = over.id as 'todo' | 'in_progress' | 'done';
    const ticketId = active.id as number;

    try {
      await api.patch(`/tickets/${ticketId}/status`, { status: newStatus });
      loadBoard();
    } catch (error) {
      console.error('Failed to update ticket status:', error);
    }
  };

  const getTicketsByStatus = (status: 'todo' | 'in_progress' | 'done') => {
    return board?.tickets.filter(t => t.status === status) || [];
  };

  if (isLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!board) {
    return <div className="flex min-h-screen items-center justify-center">Board not found</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              ← Back
            </Button>
            <div>
              <h1 className="text-xl font-bold">{board.name}</h1>
              {board.description && (
                <p className="text-sm text-muted-foreground">{board.description}</p>
              )}
            </div>
          </div>
          <Button onClick={() => setShowTicketForm(true)}>Add Ticket</Button>
        </div>
      </header>

      <main className="container mx-auto p-8">
        <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-3 gap-6">
            {(['todo', 'in_progress', 'done'] as const).map((status) => (
              <DroppableColumn
                key={status}
                id={status}
                title={
                  status === 'todo' ? '📋 To Do' :
                  status === 'in_progress' ? '🔄 In Progress' :
                  '✅ Done'
                }
                count={getTicketsByStatus(status).length}
                items={getTicketsByStatus(status).map(t => t.id)}
              >
                {getTicketsByStatus(status).map((ticket) => (
                  <TicketCard
                    key={ticket.id}
                    ticket={ticket}
                    onUpdate={loadBoard}
                    onClick={() => setSelectedTicket(ticket)}
                    members={board.members}
                  />
                ))}
              </DroppableColumn>
            ))}
          </div>
          <DragOverlay>
            {activeTicket ? (
              <div className="rotate-3 opacity-80">
                <TicketCard ticket={activeTicket} onUpdate={() => {}} members={board.members} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {showTicketForm && (
        <TicketForm
          boardId={board.id}
          onClose={() => setShowTicketForm(false)}
          onSuccess={() => {
            setShowTicketForm(false);
            loadBoard();
          }}
        />
      )}

      {selectedTicket && (
        <TicketDetailDialog
          ticket={selectedTicket}
          members={board.members}
          onClose={() => setSelectedTicket(null)}
          onUpdate={() => {
            loadBoard();
            setSelectedTicket(null);
          }}
        />
      )}
    </div>
  );
}
