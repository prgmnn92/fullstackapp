import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { useDropzone } from 'react-dropzone';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import api from '../lib/api';

interface CSVData {
  headers: string[];
  rows: Record<string, string | number>[];
}

type ChartType = 'bar' | 'pie' | 'line';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

export default function CSVAnalyzer() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [csvData, setCSVData] = useState<CSVData | null>(null);
  const [chartType, setChartType] = useState<ChartType>('bar');
  const [isUploading, setIsUploading] = useState(false);
  const [fileName, setFileName] = useState<string>('');

  const onDrop = async (acceptedFiles: File[]) => {
    if (acceptedFiles.length === 0) return;

    const file = acceptedFiles[0];
    setFileName(file.name);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await api.post('/csv/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setCSVData(response.data.data);
    } catch (error) {
      console.error('Failed to upload CSV:', error);
      alert('Failed to upload CSV file');
    } finally {
      setIsUploading(false);
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv'],
    },
    maxFiles: 1,
  });

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const renderChart = () => {
    if (!csvData || csvData.rows.length === 0) return null;

    const data = csvData.rows;

    switch (chartType) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={csvData.headers[0]} />
              <YAxis />
              <Tooltip />
              <Legend />
              {csvData.headers.slice(1).map((header, index) => (
                <Bar key={header} dataKey={header} fill={COLORS[index % COLORS.length]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        // Use first numeric column for pie chart
        const numericHeader = csvData.headers.find((h, i) => i > 0 && typeof data[0][h] === 'number');
        if (!numericHeader) return <div className="text-center">No numeric data available for pie chart</div>;

        const pieData = data.map((row) => ({
          name: String(row[csvData.headers[0]]),
          value: Number(row[numericHeader]),
        }));

        return (
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={(entry) => entry.name}
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey={csvData.headers[0]} />
              <YAxis />
              <Tooltip />
              <Legend />
              {csvData.headers.slice(1).map((header, index) => (
                <Line
                  key={header}
                  type="monotone"
                  dataKey={header}
                  stroke={COLORS[index % COLORS.length]}
                  strokeWidth={2}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <h1 className="text-xl font-bold">CSV Analyzer</h1>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')}>
              ← Dashboard
            </Button>
            <span className="text-sm text-muted-foreground">{user?.username}</span>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto p-8">
        <div className="mb-6">
          <h2 className="mb-2 text-2xl font-bold">Upload and Visualize CSV Data</h2>
          <p className="text-muted-foreground">
            Drag and drop a CSV file or click to browse. The data will be visualized in bar, pie, and line charts.
          </p>
        </div>

        {!csvData ? (
          <Card>
            <CardContent className="pt-6">
              <div
                {...getRootProps()}
                className={`cursor-pointer rounded-lg border-2 border-dashed p-12 text-center transition-colors ${
                  isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400'
                }`}
              >
                <input {...getInputProps()} />
                {isUploading ? (
                  <p className="text-lg">Uploading...</p>
                ) : isDragActive ? (
                  <p className="text-lg">Drop the CSV file here...</p>
                ) : (
                  <div>
                    <p className="mb-2 text-lg font-medium">Drag & drop a CSV file here</p>
                    <p className="text-sm text-muted-foreground">or click to select a file</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Data Visualization: {fileName}</CardTitle>
                  <Button variant="outline" onClick={() => setCSVData(null)}>
                    Upload New File
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 flex gap-2">
                  <Button
                    variant={chartType === 'bar' ? 'default' : 'outline'}
                    onClick={() => setChartType('bar')}
                  >
                    Bar Chart
                  </Button>
                  <Button
                    variant={chartType === 'pie' ? 'default' : 'outline'}
                    onClick={() => setChartType('pie')}
                  >
                    Pie Chart
                  </Button>
                  <Button
                    variant={chartType === 'line' ? 'default' : 'outline'}
                    onClick={() => setChartType('line')}
                  >
                    Line Chart
                  </Button>
                </div>

                {renderChart()}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Data Table</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-gray-50">
                        {csvData.headers.map((header) => (
                          <th key={header} className="p-2 text-left font-medium">
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {csvData.rows.map((row, index) => (
                        <tr key={index} className="border-b hover:bg-gray-50">
                          {csvData.headers.map((header) => (
                            <td key={header} className="p-2">
                              {String(row[header])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
