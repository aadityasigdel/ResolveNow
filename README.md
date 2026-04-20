#ResolveNow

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
React
JavaScript
Vite
Tailwind CSS
Redux Toolkit
React Router
Google Maps API

### 4.2 Backend Technologies
Node.js
Express.js
Socket.IO
JSON Web Tokens for authentication
Multer

### 4.3 Database
PostgreSQL
4.4 Deployment Platforms
Frontend: Netlify
Backend: Render
Database: Render

## 6. System Requirements
### 5.1 Hardware Requirements
Computer, laptop, or smartphone
Stable internet connection

### 5.2 Software Requirements
Web browser
Node.js
npm
PostgreSQL database server

## 7. Installation and Setup
The installation guide for the system is given below:

### 6.1 Step 1: Clone the Repository
git clone https://github.com/aadityasigdel/ResolveNow_Backend-

### 6.2 Step 2: Setup and Run the Backend
Open terminal window: cd ResolveNow_Backend npm install npm run dev

### 6.3 Step 3: Configure Environment Variables
Create .env files for both frontend and backend components and include the following variables.

## 8. env configuration:

DB_HOST=
DB_NAME=
DB_USER=
DB_PASSWORD=
DB_PORT=
Authentication secret:

JWT_SECRET=
Application URL:

FRONTEND_URL=
Google integration:

GOOGLE_CLIENT_ID=
VITE_GOOGLE_CLIENT_ID=
VITE_GOOGLE_MAPS_KEY=
Email service configuration:

SENDGRID_API_KEY=

## 9. Live Project
Add the live project links here:

Frontend URL:https://resolvenowfyp.netlify.app/
System Architecture Overview
The system follows a client-server architecture allowing the frontend to communicate with the backend through API

The frontend handles the user interaction.
The backend handles business logic and authentication.
The database stores the user data.

## 10. Project Structure
```text
ResolveNowBackend/
|
|-- Src/          
    |-- controllers/  
    |-- middleware/   
    |-- routers/ 
    |-- utils/           
    `-- README.md
   ```
## 11. Screenshots
Landing page and login interface
User dashboard and complaint feed
Complaint submission interface
Map-based visualization and trending view
Organization dashboard
Administrative dashboard and analytics

## 12. Future Enhancements
The following improvements can be considered for future development:

Development of mobile application
Enhanced security features such as two factor authentication.
AI-based complaint classification and prioritization
Advanced reporting capabilites.

## 13. Authors
Student Name: Aaditya Sigdel
Program: BSc (Hons) Computing
Institution: Itahari International College

## 14. License
This project has been developed for academic purposes as part of a Final Year Project.
