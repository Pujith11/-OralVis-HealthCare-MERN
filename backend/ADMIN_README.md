# Admin Functionality Documentation

## Overview
This system extends the patient submission system with comprehensive admin functionality for managing submissions, viewing details, and adding annotations. Admins can view all submissions, get detailed information, and upload annotation data with annotated images.

## Features
- ✅ Admin-only access to all submissions
- ✅ Paginated submission listing with filtering
- ✅ Detailed submission view with patient information
- ✅ Annotation upload with JSON data and annotated images
- ✅ Submission statistics and analytics
- ✅ Status tracking and management
- ✅ Secure file upload for annotations

## Admin Routes (`/admin`)

### GET `/admin/submissions`
List all submissions with pagination and filtering (Admin only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Query Parameters:**
- `page` (number): Page number (default: 1)
- `limit` (number): Items per page (default: 10)
- `status` (string): Filter by status ("uploaded", "annotated", "reported")
- `sortBy` (string): Sort field (default: "createdAt")
- `sortOrder` (string): Sort order "asc" or "desc" (default: "desc")

**Example Request:**
```
GET /admin/submissions?page=1&limit=5&status=uploaded&sortBy=createdAt&sortOrder=desc
```

**Response:**
```json
{
  "success": true,
  "data": {
    "submissions": [
      {
        "id": "submission_id",
        "name": "John Doe",
        "email": "john@example.com",
        "note": "Patient's note here",
        "imageUrl": "/uploads/submission-1234567890-123456789.jpg",
        "annotatedImageUrl": null,
        "annotationData": null,
        "status": "uploaded",
        "createdAt": "2024-01-01T00:00:00.000Z",
        "annotatedAt": null,
        "patientId": {
          "name": "John Doe",
          "email": "john@example.com"
        }
      }
    ],
    "pagination": {
      "currentPage": 1,
      "totalPages": 3,
      "totalCount": 25,
      "hasNext": true,
      "hasPrev": false
    }
  }
}
```

### GET `/admin/submission/:id`
Get single submission details with patient information (Admin only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "submission": {
      "id": "submission_id",
      "name": "John Doe",
      "email": "john@example.com",
      "note": "Patient's note here",
      "imageUrl": "/uploads/submission-1234567890-123456789.jpg",
      "annotatedImageUrl": "/uploads/annotation-1234567890-123456789.jpg",
      "annotationData": {
        "findings": "Abnormal findings detected",
        "confidence": 0.85,
        "annotations": [
          {
            "type": "circle",
            "coordinates": [100, 100],
            "radius": 50,
            "label": "Suspicious area"
          }
        ]
      },
      "status": "annotated",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "annotatedAt": "2024-01-01T12:00:00.000Z",
      "patientId": {
        "name": "John Doe",
        "email": "john@example.com",
        "role": "patient",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    }
  }
}
```

### POST `/admin/annotate/:id`
Upload annotation JSON data and annotated image (Admin only).

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `annotationData` (string): JSON string containing annotation data
- `annotatedImage` (file): Annotated image file (JPEG, JPG, PNG, GIF, WebP)

**Example annotationData JSON:**
```json
{
  "findings": "Abnormal findings detected in the upper region",
  "confidence": 0.85,
  "severity": "moderate",
  "annotations": [
    {
      "type": "circle",
      "coordinates": [100, 100],
      "radius": 50,
      "label": "Suspicious area",
      "color": "#ff0000"
    },
    {
      "type": "rectangle",
      "coordinates": [200, 200],
      "width": 100,
      "height": 80,
      "label": "Normal region",
      "color": "#00ff00"
    }
  ],
  "recommendations": [
    "Further investigation recommended",
    "Follow-up in 3 months"
  ],
  "annotator": "Dr. Smith",
  "annotationDate": "2024-01-01T12:00:00.000Z"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Submission annotated successfully",
  "data": {
    "submission": {
      "id": "submission_id",
      "name": "John Doe",
      "email": "john@example.com",
      "note": "Patient's note here",
      "imageUrl": "/uploads/submission-1234567890-123456789.jpg",
      "annotatedImageUrl": "/uploads/annotation-1234567890-123456789.jpg",
      "annotationData": {
        "findings": "Abnormal findings detected",
        "confidence": 0.85,
        "annotations": [...]
      },
      "status": "annotated",
      "createdAt": "2024-01-01T00:00:00.000Z",
      "annotatedAt": "2024-01-01T12:00:00.000Z"
    }
  }
}
```

### GET `/admin/stats`
Get submission statistics and analytics (Admin only).

**Headers:**
```
Authorization: Bearer <jwt_token>
```

**Response:**
```json
{
  "success": true,
  "data": {
    "stats": {
      "total": 150,
      "uploaded": 45,
      "annotated": 80,
      "reported": 25,
      "recent": 12
    }
  }
}
```

## Updated Submission Model

### New Fields Added:
- **annotationData** (Mixed): JSON object containing annotation information
- **annotatedImageUrl** (String): Path to the annotated image file
- **annotatedAt** (Date): Timestamp when annotation was completed

### Annotation Data Structure:
```json
{
  "findings": "Description of findings",
  "confidence": 0.85,
  "severity": "low|moderate|high",
  "annotations": [
    {
      "type": "circle|rectangle|polygon|point",
      "coordinates": [x, y],
      "radius": 50,
      "width": 100,
      "height": 80,
      "label": "Annotation label",
      "color": "#ff0000"
    }
  ],
  "recommendations": [
    "Recommendation 1",
    "Recommendation 2"
  ],
  "annotator": "Dr. Smith",
  "annotationDate": "2024-01-01T12:00:00.000Z"
}
```

## File Upload Configuration

### Admin Upload Middleware (`middleware/adminUpload.js`)
- **Storage**: Local disk storage in `/uploads` directory
- **File Types**: JPEG, JPG, PNG, GIF, WebP only
- **File Size**: Maximum 10MB (larger than patient uploads)
- **Naming**: `annotation-{timestamp}-{random}.{extension}`
- **Directory**: Uses same `/uploads` directory as patient uploads

## Frontend Integration Examples

### React Admin Dashboard Component
```jsx
import React, { useState, useEffect } from 'react';

const AdminDashboard = () => {
  const [submissions, setSubmissions] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubmissions();
    fetchStats();
  }, []);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/admin/submissions?page=1&limit=10', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) {
        setSubmissions(result.data.submissions);
      }
    } catch (error) {
      console.error('Error fetching submissions:', error);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const result = await response.json();
      if (result.success) {
        setStats(result.data.stats);
      }
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const annotateSubmission = async (submissionId, annotationData, annotatedImage) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('annotationData', JSON.stringify(annotationData));
      formData.append('annotatedImage', annotatedImage);

      const response = await fetch(`/admin/annotate/${submissionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        alert('Annotation uploaded successfully!');
        fetchSubmissions(); // Refresh the list
      } else {
        alert(`Annotation failed: ${result.message}`);
      }
    } catch (error) {
      console.error('Error annotating submission:', error);
    }
  };

  return (
    <div className="admin-dashboard">
      <h1>Admin Dashboard</h1>
      
      {/* Statistics */}
      <div className="stats">
        <h2>Statistics</h2>
        <div className="stats-grid">
          <div className="stat-card">
            <h3>Total Submissions</h3>
            <p>{stats.total || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Uploaded</h3>
            <p>{stats.uploaded || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Annotated</h3>
            <p>{stats.annotated || 0}</p>
          </div>
          <div className="stat-card">
            <h3>Reported</h3>
            <p>{stats.reported || 0}</p>
          </div>
        </div>
      </div>

      {/* Submissions List */}
      <div className="submissions">
        <h2>Recent Submissions</h2>
        <div className="submissions-list">
          {submissions.map(submission => (
            <div key={submission.id} className="submission-card">
              <h3>{submission.name}</h3>
              <p>Email: {submission.email}</p>
              <p>Status: {submission.status}</p>
              <p>Created: {new Date(submission.createdAt).toLocaleDateString()}</p>
              <div className="actions">
                <button onClick={() => viewSubmission(submission.id)}>
                  View Details
                </button>
                {submission.status === 'uploaded' && (
                  <button onClick={() => openAnnotationModal(submission.id)}>
                    Annotate
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
```

### Annotation Upload Component
```jsx
import React, { useState } from 'react';

const AnnotationUpload = ({ submissionId, onClose }) => {
  const [annotationData, setAnnotationData] = useState({
    findings: '',
    confidence: 0.5,
    severity: 'low',
    annotations: [],
    recommendations: [],
    annotator: ''
  });
  const [annotatedImage, setAnnotatedImage] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!annotatedImage) {
      alert('Please select an annotated image');
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      formData.append('annotationData', JSON.stringify(annotationData));
      formData.append('annotatedImage', annotatedImage);

      const response = await fetch(`/admin/annotate/${submissionId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const result = await response.json();
      if (result.success) {
        alert('Annotation uploaded successfully!');
        onClose();
      } else {
        alert(`Upload failed: ${result.message}`);
      }
    } catch (error) {
      console.error('Error uploading annotation:', error);
      alert('Network error occurred');
    }
  };

  return (
    <div className="annotation-modal">
      <h2>Upload Annotation</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Findings:</label>
          <textarea
            value={annotationData.findings}
            onChange={(e) => setAnnotationData({
              ...annotationData,
              findings: e.target.value
            })}
            required
          />
        </div>
        
        <div>
          <label>Confidence:</label>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={annotationData.confidence}
            onChange={(e) => setAnnotationData({
              ...annotationData,
              confidence: parseFloat(e.target.value)
            })}
          />
          <span>{Math.round(annotationData.confidence * 100)}%</span>
        </div>

        <div>
          <label>Severity:</label>
          <select
            value={annotationData.severity}
            onChange={(e) => setAnnotationData({
              ...annotationData,
              severity: e.target.value
            })}
          >
            <option value="low">Low</option>
            <option value="moderate">Moderate</option>
            <option value="high">High</option>
          </select>
        </div>

        <div>
          <label>Annotated Image:</label>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAnnotatedImage(e.target.files[0])}
            required
          />
        </div>

        <div>
          <label>Annotator:</label>
          <input
            type="text"
            value={annotationData.annotator}
            onChange={(e) => setAnnotationData({
              ...annotationData,
              annotator: e.target.value
            })}
            required
          />
        </div>

        <div className="actions">
          <button type="submit">Upload Annotation</button>
          <button type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </div>
  );
};

export default AnnotationUpload;
```

## Testing the Admin API

### Using curl:

```bash
# Get all submissions
curl -X GET "http://localhost:5000/admin/submissions?page=1&limit=5" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"

# Get specific submission
curl -X GET http://localhost:5000/admin/submission/SUBMISSION_ID \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"

# Upload annotation
curl -X POST http://localhost:5000/admin/annotate/SUBMISSION_ID \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN" \
  -F "annotationData={\"findings\":\"Test findings\",\"confidence\":0.8}" \
  -F "annotatedImage=@/path/to/annotated/image.jpg"

# Get statistics
curl -X GET http://localhost:5000/admin/stats \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN"
```

## Security Features

1. **Admin-Only Access**: All routes require admin role
2. **JWT Authentication**: Valid token required for all operations
3. **File Validation**: Only image files allowed for annotations
4. **Input Validation**: JSON validation for annotation data
5. **Status Validation**: Prevents duplicate annotations
6. **Error Handling**: Comprehensive error responses

## Error Handling

### Common Error Responses

#### Submission Not Found
```json
{
  "success": false,
  "message": "Submission not found"
}
```

#### Already Annotated
```json
{
  "success": false,
  "message": "Submission has already been annotated"
}
```

#### Invalid JSON
```json
{
  "success": false,
  "message": "Invalid JSON format for annotation data"
}
```

#### File Too Large
```json
{
  "success": false,
  "message": "File too large. Maximum size is 10MB."
}
```

## Next Steps

1. **Report Generation**: Add report generation functionality
2. **Bulk Operations**: Implement bulk annotation features
3. **Advanced Filtering**: Add more filtering options
4. **Export Features**: Export submissions and statistics
5. **Notification System**: Notify patients when annotations are complete
6. **Audit Trail**: Track all admin actions and changes

## Database Indexes

The system includes optimized indexes for:
- Patient queries (`patientId`, `createdAt`)
- Status filtering (`status`)
- General queries (`createdAt`)

This ensures efficient querying even with large datasets.
