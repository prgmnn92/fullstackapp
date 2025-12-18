import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface Board {
  id: number;
  name: string;
  description: string | null;
  role: string;
  members: Array<{ id: number; username: string; email: string; role: string }>;
}

interface BoardCardProps {
  board: Board;
}

export default function BoardCard({ board }: BoardCardProps) {
  const navigate = useNavigate();

  return (
    <Card
      className="cursor-pointer transition-shadow hover:shadow-lg"
      onClick={() => navigate(`/boards/${board.id}`)}
    >
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>{board.name}</span>
          <span className="text-xs font-normal bg-gray-100 px-2 py-1 rounded">
            {board.role}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {board.description && (
          <p className="text-sm text-muted-foreground mb-3">{board.description}</p>
        )}
        {board.members && board.members.length > 0 && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>👥 {board.members.length} {board.members.length === 1 ? 'member' : 'members'}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
