import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import api from '../../lib/api';

interface User {
  id: number;
  username: string;
  email: string;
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

interface TicketDetailDialogProps {
  ticket: Ticket;
  members: Array<{ id: number; username: string; email: string; role: string }>;
  onClose: () => void;
  onUpdate: () => void;
}

export default function TicketDetailDialog({ ticket, members, onClose, onUpdate }: TicketDetailDialogProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description || '');
  const [priority, setPriority] = useState(ticket.priority);
  const [assignedToId, setAssignedToId] = useState<number | null>(ticket.assignedToId);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put(`/tickets/${ticket.id}`, {
        title,
        description: description || null,
        priority,
      });

      if (assignedToId !== ticket.assignedToId) {
        await api.patch(`/tickets/${ticket.id}/assign`, {
          assignedToId,
        });
      }

      onUpdate();
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update ticket:', error);
      alert('Failed to update ticket');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this ticket?')) return;

    setIsDeleting(true);
    try {
      await api.delete(`/tickets/${ticket.id}`);
      onUpdate();
      onClose();
    } catch (error) {
      console.error('Failed to delete ticket:', error);
      alert('Failed to delete ticket');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{isEditing ? 'Edit Ticket' : 'Ticket Details'}</CardTitle>
            <Button variant="ghost" onClick={onClose}>✕</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {isEditing ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[120px] rounded-md border border-input bg-background px-3 py-2 text-sm"
                  placeholder="Enter ticket description"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority</Label>
                <select
                  id="priority"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="assignee">Assign to</Label>
                <select
                  id="assignee"
                  value={assignedToId || ''}
                  onChange={(e) => setAssignedToId(e.target.value ? Number(e.target.value) : null)}
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">Unassigned</option>
                  {members.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.username}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-semibold">{ticket.title}</h3>
                  {ticket.description && (
                    <p className="mt-2 text-sm text-muted-foreground whitespace-pre-wrap">{ticket.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Status:</span>{' '}
                    <span className="capitalize">{ticket.status.replace('_', ' ')}</span>
                  </div>
                  <div>
                    <span className="font-medium">Priority:</span>{' '}
                    <span className={`capitalize px-2 py-1 rounded ${
                      ticket.priority === 'high' ? 'bg-red-100 text-red-800' :
                      ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {ticket.priority}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Assigned to:</span>{' '}
                    {ticket.assignedTo ? ticket.assignedTo.username : 'Unassigned'}
                  </div>
                  <div>
                    <span className="font-medium">Created:</span>{' '}
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4">
                <Button onClick={() => setIsEditing(true)}>Edit Ticket</Button>
                <Button variant="destructive" onClick={handleDelete} disabled={isDeleting}>
                  {isDeleting ? 'Deleting...' : 'Delete Ticket'}
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
