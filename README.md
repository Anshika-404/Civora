# Civora – Your City, Your Voice

Civora is a full-stack civic issue reporting and management platform designed to connect citizens with local authorities. It enables citizens to report public issues, track complaint progress, and participate in improving their communities.

The platform focuses on improving communication, transparency, and accountability in civic issue resolution, with an initial focus on Jabalpur.

## Key Features

### Citizen
- Register and log in securely.
- Report civic issues with descriptions, categories, images, and optional location.
- View, edit, and manage submitted complaints.
- Explore publicly reported issues.
- Upvote and comment on complaints.
- Track complaint status updates in real time.
- Verify resolved complaints or request reopening if an issue remains unresolved.

### Authority
- Access assigned complaints.
- Review and manage reported issues.
- Update complaint status and priority.
- Manage complaint resolution workflows.

### Admin
- View platform dashboard and analytics.
- Manage users and their roles.
- Manage departments.
- View and manage complaints.
- Monitor complaint statistics and platform activity.

## Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Lucide React
- Leaflet

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- Socket.IO
- Multer

### Third-Party Services
- Cloudinary – Image storage
- Leaflet with CARTO tiles – Interactive maps
- Vercel – Frontend deployment
- Render – Backend deployment
- MongoDB Atlas – Cloud database

## System Architecture

Civora follows a client-server architecture.

1. The React frontend provides the user interface.
2. The Express backend handles API requests and business logic.
3. MongoDB Atlas stores application data.
4. JWT handles authentication and role-based access.
5. Cloudinary stores uploaded complaint images.
6. Socket.IO provides real-time complaint status updates.

## Database Collections

The application uses MongoDB collections:

- **Users:** Stores user details, credentials, and roles.
- **Complaints:** Stores complaint information, status, location, priority, and assignments.
- **Comments:** Stores comments associated with complaints.
- **Departments:** Stores department information and authority assignments.

## Complaint Workflow

A complaint can move through the following statuses:

`Reported → Under Review → Verified → Assigned → In Progress → Resolved → Closed`

If the citizen is not satisfied with the resolution, the complaint can be reopened.


## API Modules

The backend REST API is organized into the following route modules:

- **Authentication Routes:** User registration and login.
- **Admin Routes:** User, department, complaint, and analytics management.
- **Authority Routes:** Assigned complaint management and status updates.
- **Complaint Routes:** Complaint creation, retrieval, updates, deletion, and community interactions.
- **Comment Routes:** Adding and retrieving complaint comments.

All protected endpoints use JWT authentication and role-based authorization where required.


## Installation and Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Cloudinary account

### 1. Clone the Repository

```bash
git clone https://github.com/Anshika-404/Civora.git
cd Civora
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder and configure:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

npm start

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## Deployment

Civora is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

Production environment variables are configured through the respective deployment platforms.

## Security

- JWT-based authentication.
- Role-based access control.
- Protected backend routes.
- Password hashing.
- Input validation.
- Restricted image uploads.
- Environment variables for sensitive configuration.

## Future Scope

- Advanced complaint analytics.
- Improved duplicate complaint detection.
- Enhanced department performance monitoring.
- Expansion to additional cities.
- Additional notification channels.

## Author

**Anshika Verma**

B.Tech – Computer Science and Engineering

GitHub: [Anshika-404](https://github.com/Anshika-404)