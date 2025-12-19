import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import api from '../lib/api';

interface Assignment {
  userId: number;
  username: string;
  email: string;
  assignedAt: string;
}

export default function TestAssignPage() {
  const { testId } = useParams<{ testId: string }>();
  const navigate = useNavigate();
  const [testTitle, setTestTitle] = useState('');
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [userEmail, setUserEmail] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);

  useEffect(() => {
    loadTestAndAssignments();
  }, [testId]);

  const loadTestAndAssignments = async () => {
    try {
      // Load test details
      const testResponse = await api.get(`/tests/${testId}`);
      setTestTitle(testResponse.data.test.title);

      // Note: In a complete implementation, we would also load existing assignments
      // For now, we'll just handle new assignments
    } catch (error) {
      console.error('Failed to load test:', error);
      alert('Failed to load test');
      navigate('/tests');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userEmail.trim()) {
      alert('User email is required');
      return;
    }

    setIsAssigning(true);

    try {
      await api.post(`/tests/${testId}/assign`, {
        userEmail: userEmail.trim(),
      });

      alert('Test assigned successfully!');
      setUserEmail('');

      // Refresh assignments (in a complete implementation)
      // loadTestAndAssignments();
    } catch (error: any) {
      console.error('Failed to assign test:', error);
      alert(error.response?.data?.error || 'Failed to assign test');
    } finally {
      setIsAssigning(false);
    }
  };

  const handleBulkAssign = async () => {
    const emails = prompt('Enter user emails (comma-separated):');
    if (!emails) return;

    const emailList = emails.split(',').map(e => e.trim()).filter(e => e);
    if (emailList.length === 0) {
      alert('No valid emails provided');
      return;
    }

    setIsAssigning(true);

    try {
      await api.post(`/tests/${testId}/assign-bulk`, {
        userEmails: emailList,
      });

      alert(`Test assigned to ${emailList.length} users!`);
    } catch (error: any) {
      console.error('Failed to bulk assign test:', error);
      alert(error.response?.data?.error || 'Failed to assign test');
    } finally {
      setIsAssigning(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">Assign Test</h1>
          <Button variant="outline" onClick={() => navigate('/tests')}>
            Back to Tests
          </Button>
        </div>
      </header>

      <main className="container mx-auto p-8 max-w-2xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{testTitle}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Assign this test to users by entering their email addresses
            </p>
          </CardHeader>
        </Card>

        {/* Single Assignment */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Assign to Single User</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAssign} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="userEmail">User Email</Label>
                <Input
                  id="userEmail"
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="user@example.com"
                  required
                />
              </div>

              <Button type="submit" disabled={isAssigning}>
                {isAssigning ? 'Assigning...' : 'Assign Test'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Bulk Assignment */}
        <Card>
          <CardHeader>
            <CardTitle>Bulk Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Assign this test to multiple users at once by providing a comma-separated list of email addresses.
            </p>
            <Button
              variant="outline"
              onClick={handleBulkAssign}
              disabled={isAssigning}
            >
              Bulk Assign Users
            </Button>
          </CardContent>
        </Card>

        {/* Current Assignments */}
        {assignments.length > 0 && (
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Current Assignments ({assignments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {assignments.map((assignment) => (
                  <div
                    key={assignment.userId}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded"
                  >
                    <div>
                      <p className="font-medium">{assignment.username}</p>
                      <p className="text-sm text-muted-foreground">{assignment.email}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {new Date(assignment.assignedAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
