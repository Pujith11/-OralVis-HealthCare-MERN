# Patient Submission System Documentation

## Overview
This system allows patients to upload submissions with images, notes, and other details. The system includes proper authentication, file upload handling, and database storage.

## Features
- ✅ Patient-only submission uploads
- ✅ Image file upload with multer
- ✅ File validation (type, size)
- ✅ Secure file storage in /uploads directory
- ✅ Submission status tracking
- ✅ Patient can view their own submissions

## File Structure
```
backend/
├── models/
│   └── Submission.js         # Submission model
├── middleware/
│   └── upload.js            # Multer configuration
├── Routes/
│   └── patient.js           # Patient routes with upload
└── uploads/                 # Directory for uploaded images
```

## Submission Model Fields

### `models/Submission.js`
- **patientId** (ObjectId): Reference to User model
- **name** (String): Patient's name (2-100 characters)
- **email** (String): Patient's email (validated format)
- **note** (String): Submission note (max 1000 characters)
- **imageUrl** (String): Path to uploaded image
- **reportUrl** (String): Path to generated report (optional)
- **status** (Enum): "uploaded", "annotated", "reported" (default: "uploaded")
- **createdAt** (Date): Submission creation timestamp
- **updatedAt** (Date): Last update timestamp

## API Endpoints

### Patient Submission Routes (`/patient`)

#### POST `/patient/upload`
Upload a new submission with image (Patient only).

**Headers:**
```
Authorization: Bearer <jwt_token>
Content-Type: multipart/form-data
```

**Form Data:**
- `name` (string): Patient's name
- `email` (string): Patient's email
- `note` (string): Submission note
- `image` (file): Image file (JPEG, JPG, PNG, GIF, WebP)

**Response:**
```json
{
  "success": true,
  "message": "Submission uploaded successfully",
  "data": {
    "submission": {
      "id": "submission_id",
      "name": "John Doe",
      "email": "john@example.com",
      "note": "Patient's note here",
      "imageUrl": "/uploads/submission-1234567890-123456789.jpg",
      "status": "uploaded",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

#### GET `/patient/submissions`
Get all submissions for the authenticated patient.

**Headers:**
```
Authorization: Bearer <jwt_token>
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
        "status": "uploaded",
        "createdAt": "2024-01-01T00:00:00.000Z"
      }
    ],
    "count": 1
  }
}
```

#### GET `/patient/submission/:id`
Get a specific submission by ID (Patient only).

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
      "status": "uploaded",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

## File Upload Configuration

### `middleware/upload.js`
- **Storage**: Local disk storage in `/uploads` directory
- **File Types**: JPEG, JPG, PNG, GIF, WebP only
- **File Size**: Maximum 5MB
- **Naming**: Unique filenames with timestamp and random suffix
- **Directory**: Automatically creates `/uploads` directory if it doesn't exist

## Security Features

1. **Authentication Required**: All submission routes require valid JWT token
2. **Role-Based Access**: Only patients can upload submissions
3. **File Validation**: Only image files are allowed
4. **Size Limits**: 5MB maximum file size
5. **Input Validation**: Email format, text length validation
6. **Patient Isolation**: Patients can only access their own submissions

## Error Handling

### Common Error Responses

#### File Too Large
```json
{
  "success": false,
  "message": "File too large. Maximum size is 5MB."
}
```

#### Invalid File Type
```json
{
  "success": false,
  "message": "Only image files (JPEG, JPG, PNG, GIF, WebP) are allowed!"
}
```

#### Missing Required Fields
```json
{
  "success": false,
  "message": "Name, email, and note are required"
}
```

#### Invalid Email Format
```json
{
  "success": false,
  "message": "Please enter a valid email address"
}
```

#### Note Too Long
```json
{
  "success": false,
  "message": "Note cannot exceed 1000 characters"
}
```

## Frontend Integration

### Upload Form Example (HTML)
```html
<form id="submissionForm" enctype="multipart/form-data">
  <input type="text" name="name" placeholder="Your Name" required>
  <input type="email" name="email" placeholder="Your Email" required>
  <textarea name="note" placeholder="Your Note" maxlength="1000" required></textarea>
  <input type="file" name="image" accept="image/*" required>
  <button type="submit">Upload Submission</button>
</form>
```

### JavaScript Upload Example
```javascript
const form = document.getElementById('submissionForm');
const token = localStorage.getItem('token');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const formData = new FormData(form);
  
  try {
    const response = await fetch('/patient/upload', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    const result = await response.json();
    
    if (result.success) {
      console.log('Upload successful:', result.data.submission);
      // Handle success
    } else {
      console.error('Upload failed:', result.message);
      // Handle error
    }
  } catch (error) {
    console.error('Network error:', error);
  }
});
```

### React Upload Component Example
```jsx
import React, { useState } from 'react';

const SubmissionUpload = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    note: '',
    image: null
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('email', formData.email);
    submitData.append('note', formData.note);
    submitData.append('image', formData.image);

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/patient/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: submitData
      });

      const result = await response.json();
      
      if (result.success) {
        alert('Submission uploaded successfully!');
        setFormData({ name: '', email: '', note: '', image: null });
      } else {
        alert(`Upload failed: ${result.message}`);
      }
    } catch (error) {
      alert('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Your Name"
        value={formData.name}
        onChange={(e) => setFormData({...formData, name: e.target.value})}
        required
      />
      <input
        type="email"
        placeholder="Your Email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        required
      />
      <textarea
        placeholder="Your Note"
        value={formData.note}
        onChange={(e) => setFormData({...formData, note: e.target.value})}
        maxLength="1000"
        required
      />
      <input
        type="file"
        accept="image/*"
        onChange={(e) => setFormData({...formData, image: e.target.files[0]})}
        required
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Uploading...' : 'Upload Submission'}
      </button>
    </form>
  );
};

export default SubmissionUpload;
```

## Testing the API

### Using curl:
```bash
# Upload a submission (replace with actual token and file path)
curl -X POST http://localhost:5000/patient/upload \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "name=John Doe" \
  -F "email=john@example.com" \
  -F "note=This is my submission note" \
  -F "image=@/path/to/image.jpg"

# Get patient's submissions
curl -X GET http://localhost:5000/patient/submissions \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Get specific submission
curl -X GET http://localhost:5000/patient/submission/SUBMISSION_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman:
1. Set up environment variables for `base_url` and `token`
2. Create a POST request to `/patient/upload`
3. Set Authorization header to `Bearer {{token}}`
4. Use form-data body with the required fields
5. Select the image file in the `image` field

## File Storage

- **Location**: `/uploads` directory in backend
- **Naming Convention**: `submission-{timestamp}-{random}.{extension}`
- **Access**: Images are served statically via `/uploads` route
- **Cleanup**: Consider implementing cleanup for old/unused files

## Next Steps

1. **Admin Routes**: Create admin routes to view all submissions
2. **Status Updates**: Implement status change functionality
3. **Report Generation**: Add report generation and storage
4. **Image Processing**: Add image resizing/optimization
5. **File Cleanup**: Implement automatic cleanup of old files
6. **Notifications**: Add email notifications for status changes

## Security Considerations

1. **File Validation**: Always validate file types and sizes
2. **Path Traversal**: Ensure uploaded files don't access system files
3. **Storage Limits**: Monitor disk space usage
4. **Access Control**: Verify patient ownership of submissions
5. **Input Sanitization**: Sanitize all text inputs
6. **Rate Limiting**: Consider implementing upload rate limits
