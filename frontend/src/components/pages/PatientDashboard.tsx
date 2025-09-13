import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { uploadSubmission, getPatientSubmissions, Submission } from '../../api/submissions';
import './Dashboard.css';

const PatientDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    note: '',
    image: null as File | null
  });

  // Load submissions on component mount
  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      setLoading(true);
      const response = await getPatientSubmissions();
      setSubmissions(response.data.submissions);
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setFormData(prev => ({
        ...prev,
        image: file
      }));
      setError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.note || !formData.image) {
      setError('All fields are required');
      return;
    }

    try {
      setUploading(true);
      setError(null);
      
      await uploadSubmission(
        formData.name,
        formData.email,
        formData.note,
        formData.image
      );
      
      setSuccess('Submission uploaded successfully!');
      setFormData({
        name: '',
        email: '',
        note: '',
        image: null
      });
      // Reset file input
      const fileInput = document.getElementById('image') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
      // Reload submissions
      await loadSubmissions();
    } catch (error: any) {
      setError(error.response?.data?.message || 'Failed to upload submission');
    } finally {
      setUploading(false);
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
          <h1>Patient Dashboard</h1>
          <div className="user-info">
            <span>Welcome, {user?.name}!</span>
            <button onClick={logout} className="logout-btn">Logout</button>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Upload Form */}
        <div className="card">
          <h2>Upload Teeth Photo</h2>
          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-group">
              <label htmlFor="name">Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                placeholder="Enter your full name"
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email *</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                required
                placeholder="Enter your email address"
              />
            </div>

            <div className="form-group">
              <label htmlFor="note">Note *</label>
              <textarea
                id="note"
                name="note"
                value={formData.note}
                onChange={handleInputChange}
                required
                placeholder="Describe your dental concern or any additional notes"
                rows={4}
                maxLength={1000}
              />
              <small className="char-count">{formData.note.length}/1000 characters</small>
            </div>

            <div className="form-group">
              <label htmlFor="image">Teeth Photo *</label>
              <input
                type="file"
                id="image"
                name="image"
                onChange={handleFileChange}
                accept="image/*"
                required
              />
              <small>Accepted formats: JPG, PNG, GIF. Max size: 5MB</small>
            </div>

            {error && <div className="error-message">{error}</div>}
            {success && <div className="success-message">{success}</div>}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={uploading}
            >
              {uploading ? 'Uploading...' : 'Upload Submission'}
            </button>
          </form>
        </div>

        {/* Submissions List */}
        <div className="card">
          <h2>Your Submissions</h2>
          {loading ? (
            <div className="loading">Loading submissions...</div>
          ) : submissions.length === 0 ? (
            <div className="empty-state">
              <p>No submissions yet. Upload your first teeth photo above!</p>
            </div>
          ) : (
            <div className="submissions-list">
              {submissions.map((submission) => (
                <div key={submission.id} className="submission-item">
                  <div className="submission-header">
                    <h3>{submission.name}</h3>
                    {getStatusBadge(submission.status)}
                  </div>
                  <div className="submission-details">
                    <p><strong>Email:</strong> {submission.email}</p>
                    <p><strong>Note:</strong> {submission.note}</p>
                    <p><strong>Submitted:</strong> {formatDate(submission.createdAt)}</p>
                    {submission.annotatedAt && (
                      <p><strong>Annotated:</strong> {formatDate(submission.annotatedAt)}</p>
                    )}
                  </div>
                  <div className="submission-actions">
                    <img 
                      src={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${submission.imageUrl}`}
                      alt="Teeth photo"
                      className="submission-image"
                    />
                    {submission.reportUrl && (
                      <a 
                        href={`${process.env.REACT_APP_API_URL || 'http://localhost:5000'}${submission.reportUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="download-btn"
                      >
                        Download PDF Report
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
