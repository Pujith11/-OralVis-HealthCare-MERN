# MERN Frontend - Dental Image Annotation System

A complete React + TypeScript frontend for a dental image annotation system with role-based authentication and file upload capabilities.

## 🚀 Features

### Authentication System
- **JWT-based authentication** with localStorage token storage
- **Role-based access control** (Patient/Admin)
- **Automatic token refresh** and expiration handling
- **Protected routes** with role-based redirects

### Patient Dashboard
- **Upload form** for teeth photos with validation
- **Form fields**: Name, Email, Note, Image file
- **File validation**: Image types only, 5MB size limit
- **Submissions list** with status tracking
- **PDF report download** links (when available)

### Admin Dashboard
- **Statistics overview** with submission counts
- **Submissions table** with pagination and filtering
- **Annotation tools**: Rectangle, Circle, Arrow, Freehand
- **Canvas-based annotation** system
- **Save annotations** to backend
- **Status management** (uploaded → annotated → reported)

## 📁 File Structure

```
frontend/src/
├── api/
│   ├── auth.ts              # Authentication API functions
│   └── submissions.ts        # Submissions API functions
├── components/
│   └── pages/
│       ├── PatientDashboard.tsx
│       ├── AdminDashboard.tsx
│       └── Dashboard.css
├── contexts/
│   └── AuthContext.tsx      # React context for auth state
├── utils/
│   └── axios.ts             # Axios instance with JWT interceptor
├── App.tsx                  # Main app with routing
└── App.css                  # Global styles
```

## 🛠️ API Integration

### Patient Endpoints
- `POST /patient/upload` - Upload submission with image
- `GET /patient/submissions` - Get patient's submissions
- `GET /patient/submission/:id` - Get specific submission

### Admin Endpoints
- `GET /admin/submissions` - List all submissions (paginated)
- `GET /admin/submission/:id` - Get submission details
- `POST /admin/annotate/:id` - Save annotation data
- `GET /admin/stats` - Get submission statistics

## 🎨 UI Components

### PatientDashboard.tsx
- **Upload Form**: Multi-step form with validation
- **Submissions List**: Card-based layout with status badges
- **Image Preview**: Thumbnail display of uploaded images
- **Download Links**: PDF report download buttons

### AdminDashboard.tsx
- **Stats Cards**: Overview of submission counts
- **Submissions Table**: Sortable, filterable table
- **Annotation Panel**: Canvas-based drawing tools
- **Tool Selection**: Rectangle, Circle, Arrow, Freehand
- **Save Controls**: Clear and save annotation buttons

## 🔧 Key Features

### Form Validation
- **Client-side validation** for all form fields
- **File type validation** (images only)
- **File size validation** (5MB limit)
- **Email format validation**
- **Character count** for text areas

### Annotation System
- **Canvas-based drawing** with mouse events
- **Multiple annotation tools** with visual feedback
- **Real-time preview** while drawing
- **Persistent annotations** with save/load functionality
- **Image overlay** system for annotations

### Responsive Design
- **Mobile-first** approach
- **Grid layouts** that adapt to screen size
- **Touch-friendly** interface elements
- **Responsive tables** with horizontal scroll

## 🚦 State Management

### AuthContext
- **User state**: Current user information
- **Token management**: JWT token storage/retrieval
- **Loading states**: Authentication loading indicators
- **Error handling**: Authentication error management

### Component State
- **Form state**: Controlled form inputs
- **File state**: File selection and validation
- **Submission state**: List of user submissions
- **Annotation state**: Drawing tools and annotations

## 🔒 Security Features

### Route Protection
- **Authentication guards** on all protected routes
- **Role-based access** (Patient/Admin only routes)
- **Automatic redirects** based on authentication status
- **Token expiration** handling with automatic logout

### API Security
- **JWT token** automatically attached to requests
- **Request/Response interceptors** for error handling
- **Automatic token refresh** on API calls
- **Secure file upload** with validation

## 📱 Responsive Breakpoints

- **Desktop**: 1200px+ (Full layout)
- **Tablet**: 768px-1199px (Adapted layout)
- **Mobile**: <768px (Stacked layout)

## 🎯 Usage Examples

### Patient Upload
```typescript
const handleSubmit = async (formData) => {
  await uploadSubmission(
    formData.name,
    formData.email,
    formData.note,
    formData.imageFile
  );
};
```

### Admin Annotation
```typescript
const saveAnnotations = async () => {
  await saveAnnotation(
    submissionId,
    annotationData,
    annotatedImageFile
  );
};
```

### Authentication
```typescript
const { user, login, logout } = useAuth();
```

## 🔄 Data Flow

1. **User Authentication** → JWT token stored
2. **Role-based Redirect** → Appropriate dashboard
3. **Patient Upload** → Form submission → Backend API
4. **Admin Annotation** → Canvas drawing → Save to backend
5. **Status Updates** → Real-time UI updates

## 🚀 Getting Started

1. **Install dependencies**: `npm install`
2. **Set environment variables**: `REACT_APP_API_URL=http://localhost:5000/api`
3. **Start development server**: `npm start`
4. **Access application**: `http://localhost:3000`

## 📋 Requirements Met

✅ **Patient Dashboard**: Upload form with validation and submissions list  
✅ **Admin Dashboard**: Submissions table and annotation tools  
✅ **Role-based Routing**: Protected routes for patient/admin  
✅ **Clean UI**: Responsive design with modern styling  
✅ **API Integration**: Complete backend integration  
✅ **File Upload**: Image upload with validation  
✅ **Annotation Tools**: Canvas-based drawing system  
✅ **Status Management**: Real-time status updates  
✅ **Error Handling**: Comprehensive error management  
✅ **Loading States**: User feedback during operations  

The frontend is now complete and ready for production use! 🎉
