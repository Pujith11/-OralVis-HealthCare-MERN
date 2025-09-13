import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  getAllSubmissions, 
  getSubmissionDetails, 
  saveAnnotation, 
  getStats,
  Submission 
} from '../../api/submissions';
import './Dashboard.css';

interface AnnotationTool {
  type: 'rectangle' | 'circle' | 'arrow' | 'freehand';
  label: string;
}

const AdminDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');

  // Annotation tools
  const [selectedTool, setSelectedTool] = useState<AnnotationTool['type']>('rectangle');
  const [annotations, setAnnotations] = useState<any[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  const annotationTools: AnnotationTool[] = [
    { type: 'rectangle', label: 'Rectangle' },
    { type: 'circle', label: 'Circle' },
    { type: 'arrow', label: 'Arrow' },
    { type: 'freehand', label: 'Freehand' }
  ];

  useEffect(() => {
    loadSubmissions();
    loadStats();
  }, [currentPage, statusFilter]);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      const response = await getAllSubmissions(currentPage, 10, statusFilter);
      setSubmissions(response.data.submissions);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response = await getStats();
      setStats(response.data.stats);
    } catch (error: any) {
      console.error('Failed to load stats:', error);
    }
  };

  const loadSubmissionDetails = async (id: string) => {
    try {
      const response = await getSubmissionDetails(id);
      setSelectedSubmission(response.data.submission);
      setAnnotations(response.data.submission.annotationData || []);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load submission details');
    }
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || !imageRef.current) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    setIsDrawing(true);
    setStartPoint({ x, y });
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current || !startPoint) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Draw preview based on selected tool
    drawPreview(startPoint.x, startPoint.y, x, y);
  };

  const handleCanvasMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !canvasRef.current || !startPoint) return;
    
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    // Add annotation
    const newAnnotation = {
      id: Date.now().toString(),
      type: selectedTool,
      startX: startPoint.x,
      startY: startPoint.y,
      endX: x,
      endY: y,
      timestamp: new Date().toISOString()
    };
    
    setAnnotations(prev => [...prev, newAnnotation]);
    setIsDrawing(false);
    setStartPoint(null);
    
    // Redraw canvas
    redrawCanvas();
  };

  const drawPreview = (startX: number, startY: number, endX: number, endY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Redraw existing annotations
    annotations.forEach(annotation => {
      drawAnnotation(ctx, annotation);
    });
    
    // Draw preview
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    
    switch (selectedTool) {
      case 'rectangle':
        ctx.strokeRect(startX, startY, endX - startX, endY - startY);
        break;
      case 'circle':
        const radius = Math.sqrt(Math.pow(endX - startX, 2) + Math.pow(endY - startY, 2));
        ctx.beginPath();
        ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        ctx.stroke();
        break;
      case 'arrow':
        drawArrow(ctx, startX, startY, endX, endY);
        break;
      case 'freehand':
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.lineTo(endX, endY);
        ctx.stroke();
        break;
    }
    
    ctx.setLineDash([]);
  };

  const drawAnnotation = (ctx: CanvasRenderingContext2D, annotation: any) => {
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    
    switch (annotation.type) {
      case 'rectangle':
        ctx.strokeRect(annotation.startX, annotation.startY, 
          annotation.endX - annotation.startX, annotation.endY - annotation.startY);
        break;
      case 'circle':
        const radius = Math.sqrt(Math.pow(annotation.endX - annotation.startX, 2) + 
          Math.pow(annotation.endY - annotation.startY, 2));
        ctx.beginPath();
        ctx.arc(annotation.startX, annotation.startY, radius, 0, 2 * Math.PI);
        ctx.stroke();
        break;
      case 'arrow':
        drawArrow(ctx, annotation.startX, annotation.startY, annotation.endX, annotation.endY);
        break;
      case 'freehand':
        ctx.beginPath();
        ctx.moveTo(annotation.startX, annotation.startY);
        ctx.lineTo(annotation.endX, annotation.endY);
        ctx.stroke();
        break;
    }
  };

  const drawArrow = (ctx: CanvasRenderingContext2D, startX: number, startY: number, endX: number, endY: number) => {
    const headlen = 10;
    const angle = Math.atan2(endY - startY, endX - startX);
    
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(endX, endY);
    ctx.lineTo(endX - headlen * Math.cos(angle - Math.PI / 6), endY - headlen * Math.sin(angle - Math.PI / 6));
    ctx.moveTo(endX, endY);
    ctx.lineTo(endX - headlen * Math.cos(angle + Math.PI / 6), endY - headlen * Math.sin(angle + Math.PI / 6));
    ctx.stroke();
  };

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    annotations.forEach(annotation => {
      drawAnnotation(ctx, annotation);
    });
  };

  const clearAnnotations = () => {
    setAnnotations([]);
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      }
    }
  };

  const saveAnnotations = async () => {
    if (!selectedSubmission || annotations.length === 0) {
      setError('No annotations to save');
      return;
    }

    try {
      setSaving(true);
      setError(null);
      
      // Create annotated image (simplified - in real app, you'd use canvas.toBlob)
      const canvas = canvasRef.current;
      if (!canvas) return;
      
      canvas.toBlob(async (blob) => {
        if (!blob) return;
        
        const file = new File([blob], 'annotated.png', { type: 'image/png' });
        
        await saveAnnotation(selectedSubmission.id, annotations, file);
        setSuccess('Annotations saved successfully!');
        
        // Reload submissions and stats
        await loadSubmissions();
        await loadStats();
      }, 'image/png');
      
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to save annotations');
    } finally {
      setSaving(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusClasses = {
      uploaded: 'status-uploaded',
      annotated: 'status-annotated',
      reported: 'status-reported'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status as keyof typeof statusClasses]}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Admin Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}!</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Stats Cards */}
        {stats && (
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Total Submissions</h3>
              <p className="stat-number">{stats.total}</p>
            </div>
            <div className="stat-card">
              <h3>Uploaded</h3>
              <p className="stat-number">{stats.uploaded}</p>
            </div>
            <div className="stat-card">
              <h3>Annotated</h3>
              <p className="stat-number">{stats.annotated}</p>
            </div>
            <div className="stat-card">
              <h3>Reported</h3>
              <p className="stat-number">{stats.reported}</p>
            </div>
          </div>
        )}

        {/* Submissions List */}
        <div className="card">
          <div className="card-header">
            <h2>All Submissions</h2>
            <div className="filters">
              <select 
                value={statusFilter} 
                onChange={(e) => setStatusFilter(e.target.value)}
                className="filter-select"
              >
                <option value="">All Status</option>
                <option value="uploaded">Uploaded</option>
                <option value="annotated">Annotated</option>
                <option value="reported">Reported</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading">Loading submissions...</div>
          ) : (
            <>
              <div className="submissions-table">
                <table>
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Status</th>
                      <th>Submitted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((submission) => (
                      <tr key={submission.id}>
                        <td>{submission.name}</td>
                        <td>{submission.email}</td>
                        <td>{getStatusBadge(submission.status)}</td>
                        <td>{formatDate(submission.createdAt)}</td>
                        <td>
                          <button 
                            onClick={() => loadSubmissionDetails(submission.id)}
                            className="btn-primary"
                          >
                            View & Annotate
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="pagination">
                <button 
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  className="pagination-btn"
                >
                  Previous
                </button>
                <span>Page {currentPage} of {totalPages}</span>
                <button 
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  className="pagination-btn"
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>

        {/* Annotation Panel */}
        {selectedSubmission && (
          <div className="card">
            <h2>Annotation Tools - {selectedSubmission.name}</h2>
            
            <div className="annotation-panel">
              <div className="annotation-tools">
                <h3>Tools</h3>
                <div className="tool-buttons">
                  {annotationTools.map((tool) => (
                    <button
                      key={tool.type}
                      onClick={() => setSelectedTool(tool.type)}
                      className={`tool-btn ${selectedTool === tool.type ? 'active' : ''}`}
                    >
                      {tool.label}
                    </button>
                  ))}
                </div>
                <div className="tool-actions">
                  <button onClick={clearAnnotations} className="btn-secondary">
                    Clear All
                  </button>
                  <button 
                    onClick={saveAnnotations} 
                    className="btn-primary"
                    disabled={saving || annotations.length === 0}
                  >
                    {saving ? 'Saving...' : 'Save Annotations'}
                  </button>
                </div>
              </div>

              <div className="annotation-canvas">
                <div className="image-container">
                  <img
                    ref={imageRef}
                    src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${selectedSubmission.imageUrl}`}
                    alt="Teeth photo"
                    style={{ maxWidth: '100%', height: 'auto' }}
                    onLoad={() => {
                      if (imageRef.current && canvasRef.current) {
                        const img = imageRef.current;
                        canvasRef.current.width = img.offsetWidth;
                        canvasRef.current.height = img.offsetHeight;
                        redrawCanvas();
                      }
                    }}
                  />
                  <canvas
                    ref={canvasRef}
                    style={{ 
                      position: 'absolute', 
                      top: 0, 
                      left: 0, 
                      cursor: 'crosshair',
                      pointerEvents: 'auto'
                    }}
                    onMouseDown={handleCanvasMouseDown}
                    onMouseMove={handleCanvasMouseMove}
                    onMouseUp={handleCanvasMouseUp}
                  />
                </div>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
