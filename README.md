# ResolveNow

## 1. Project Overview
ResolveNow is a web-based system developed for complaint management tasks  such as the reporting, tracking, and resolution of complaints. The platform provides features such as user authentication, complaint submission, real-time status tracking, notification, map visualization, and admin management.

## 2. Project Objective
The main objective of this project is to develop an efficient and transparent complaint management system. The system aims to improve communication between users and responsible organizations, ensure accountability in complaint handling, and enhance overall user experience through a responsive and user-friendly interface.

## 3. System Features
The system provides the following key functionalities:
User registration with email verification
User login and authentication
Complaint submission with complaint details and image.
Complaint status  tracking.
Organizational complaint handling
User profile management
Notification and alert system for system events
Community engagement features
Real-time messaging between users and organizations
Administrative dashboard for system monitoring and control
report generation and export as PDF.
User session management.

## 4. Technologies Used

### 4.1 Frontend Technologies
- React
- JavaScript 
- Vite 
- Tailwind CSS 
- Redux Toolkit 
- React Router 
- Google Maps API 

### 4.2 Backend Technologies
- Node.js 
- Express.js 
- Socket.IO 
- JSON Web Tokens
- Multer

### 4.3 Database
- PostgreSQL

### 4.4 Deployment Platforms
- Frontend: Netlify
- Backend: Render
- Database: Render

## 5. System Requirements

### 5.1 Hardware Requirements
- Computer, laptop, or smartphone
- Stable internet connection

### 5.2 Software Requirements
- Web browser
- Node.js
- npm
- PostgreSQL database.

## 6. Installation and Setup
The installation guide for the system is given below:

### 6.1 Step 1: Clone the Repository
git clone https://github.com/aadityasigdel/ResolveNow_Frontend-


### 6.2 Step 2: Navigate to the Project Directory

cd ResolveNow


### 6.3 Step 3: Setup and Run the Frontend
cd ResolveNow
npm install
npm run dev


### 6.4 Step 4: Configure Environment Variables
The environment configuration files `.env` must be created for both frontend and backend components and should include variables given below:

- Database configuration:
	- `DB_HOST=`
	- `DB_NAME=`
	- `DB_USER=`
	- `DB_PASSWORD=`
	- `DB_PORT=`
- Authentication secret:
	- `JWT_SECRET=`
- Application URL:
	- `FRONTEND_URL=`
- Google integration:
	- `GOOGLE_CLIENT_ID=`
	- `VITE_GOOGLE_CLIENT_ID=`
	- `VITE_GOOGLE_MAPS_KEY=`
- Email service configuration:
	- `SENDGRID_API_KEY=`
 
## 7. Database structure
### Enums
#### User roles
```text
CREATE TYPE user_role AS ENUM ('user', 'admin', 'organization');
```
#### Complaint priority levels
```text
CREATE TYPE priority_enum AS ENUM ('Low', 'Medium', 'High');
```
#### Complaint lifecycle status
```text
CREATE TYPE complaint_status_enum AS ENUM 
('Posted', 'Noticed', 'In Progress', 'Resolved', 'Rejected');
```
-- Complaint report status
```text
CREATE TYPE report_status_enum AS ENUM 
('Pending', 'Noticed', 'Resolved', 'Declined');
```
#### Message types for chat
```text
CREATE TYPE message_type_enum AS ENUM ('text', 'image');
```
#### Friend request status
```text
CREATE TYPE friend_status AS ENUM ('pending', 'accepted', 'rejected');
```
#### Notification types
```text
CREATE TYPE notification_type_enum AS ENUM 
('NEW_COMPLAINT', 'STATUS_UPDATE', 'NEW_MESSAGE', 'REPORT_UPDATE');
```
#### Reporting timeframe categories
```text
CREATE TYPE timeframe_enum AS ENUM ('daily', 'weekly', 'monthly', 'yearly');
```
### tables
#### user
```text
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role NOT NULL,
    contact_number VARCHAR(20),
    address VARCHAR(255),
    org_type VARCHAR(50),
    org_description TEXT,
    bio TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    avatar BYTEA,
    google_id VARCHAR(255),
    auth_provider VARCHAR(50),
    istrackerverified BOOLEAN,
    email_verification_token VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_blocked BOOLEAN DEFAULT FALSE
);
```
#### complaint
```text
CREATE TABLE complaint (
    complaint_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    priority priority_enum DEFAULT 'Medium',
    status complaint_status_enum DEFAULT 'Posted',
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    address VARCHAR(255),
    img_proof TEXT,
    submission_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolution_date TIMESTAMP
);
```
#### complaint_report
```text
CREATE TABLE complaint_report (
    report_id SERIAL PRIMARY KEY,
    complaint_id INTEGER REFERENCES complaint(complaint_id) ON DELETE CASCADE,
    organization_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    reported_by INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    report_status report_status_enum,
    decline_reason TEXT,
    img_proof BYTEA
);
```

#### feedback
```text
CREATE TABLE feedback (
    feedback_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    complaint_id INTEGER REFERENCES complaint(complaint_id) ON DELETE CASCADE,
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, complaint_id)
);
```

#### vote
```text
CREATE TABLE vote (
    vote_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    complaint_id INTEGER REFERENCES complaint(complaint_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, complaint_id)
);
```
#### conversations
```text
CREATE TABLE conversations (
    conversation_id SERIAL PRIMARY KEY,
    user1_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    user2_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (user1_id < user2_id),
    UNIQUE (user1_id, user2_id)
);
```
#### messages
```text
CREATE TABLE messages (
    message_id SERIAL PRIMARY KEY,
    conversation_id INTEGER REFERENCES conversations(conversation_id) ON DELETE CASCADE,
    sender_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    message_type message_type_enum,
    content TEXT,
    image_data BYTEA,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    CHECK (
        (message_type = 'text' AND content IS NOT NULL) OR
        (message_type = 'image' AND image_data IS NOT NULL)
    )
);
```

#### notification
```
CREATE TABLE notification (
    notification_id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    complaint_id INTEGER REFERENCES complaint(complaint_id) ON DELETE CASCADE,
    type notification_type_enum,
    message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE
);
```
#### complaint
```text
CREATE TABLE user_friend (
    id SERIAL PRIMARY KEY,
    sender_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    receiver_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    status friend_status,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (sender_id, receiver_id)
);
```
#### admin_log
```text
CREATE TABLE admin_log (
    log_id SERIAL PRIMARY KEY,
    admin_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    action VARCHAR(100),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
#### report_definition
```text
CREATE TABLE report_definition (
    report_type_id SERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(user_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```
#### report_snapshot
```text
CREATE TABLE report_snapshot (
    snapshot_id SERIAL PRIMARY KEY,
    report_type_id INTEGER REFERENCES report_definition(report_type_id) ON DELETE CASCADE,
    organization_id INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    generated_by INTEGER REFERENCES users(user_id) ON DELETE CASCADE,
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    snapshot_data JSONB,
    timeframe timeframe_enum,
    period_start TIMESTAMP,
    period_end TIMESTAMP,
    CHECK (period_start <= period_end)
);
```
## 8. Live Project
- Frontend: https://resolvenowfyp.netlify.app/
- Backend: https://resolvenow-lrb8.onrender.com/

## System Architecture Overview
The system follows a client-server architecture, where the frontend communicates with the backend through RESTful APIs and real-time sockets.
- The frontend handles user interaction and presentation logic.
- The backend processes business logic, authentication, and communication.
- The database manages persistent data storage.

This layered architecture ensures scalability, maintainability, and modular development.

## 9. Project Structure
```text
ResolveNow/
|
|-- public/
|-- src/
|   |-- app/
|   |-- assets/
|   |-- constants/
|   |-- features/
|   |-- hooks/
|   |-- shared/
|   |-- utils/
`-- README.md
```


## 10. Screenshots
Screenshot for the system are given below: https://collection.cloudinary.com/diiqum0zv/aa43d1459e6831d33c50e8c3ce6a993e

## 11. Future Enhancements
The following improvements can be considered for future development:
Development of mobile application
Enhanced security features such as two factor authentication.
AI-based complaint classification and prioritization
Advanced reporting capabilites.


## 12. Authors
- Student Name: Aaditya Sigdel
- Program: BSc (Hons) Computing
- Institution: Itahari International College

## 13. License
This project has been developed for academic purposes as part of a Final Year Project.
