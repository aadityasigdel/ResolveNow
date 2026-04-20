# ResolveNow

## 1. Project Overview
ResolveNow is a web-based system developed to facilitate the reporting, tracking, and resolution of public complaints through collaboration between users, organizations, and administrators. The platform provides features such as user authentication, complaint submission with supporting evidence, real-time tracking, notification systems, map-based visualization, and administrative monitoring and responsiveness.

## 2. Project Objective
The primary objective of this project is to design and implement an efficient and transparent complaint management system. The system aims to improve communication between users and responsible organizations, ensure accountability in complaint handling, and enhance overall user experience through a responsive and user-friendly interface.

## 3. System Features
The system provides the following key functionalities:
- User registration with email verification
- User login and authentication
- Complaint submission with title, description, location, and image proof
- Complaint tracking with status lifecycle.
- Organizational complaint handling
- User dashboard and profile management
- Notification and alert system for system events
- Community engagement features 
- Real-time messaging between users.
- Administrative management.
- Data analytics, report generation, and PDF export.
- Secure session management and logout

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
The following steps describe the process required to run the system locally:

### 6.1 Step 1: Clone the Repository
git clone https://github.com/aadityasigdel/ResolveNow_Frontend-


### 6.2 Step 2: Navigate to the Project Directory

cd ResolveNow


### 6.3 Step 3: Setup and Run the Frontend
cd ResolveNow
npm install
npm run dev

### 6.4 Step 4: Setup and Run the Backend
Open a new terminal window:

cd ResolveNowBackend
npm install
npm run dev

### 6.5 Step 5: Configure Environment Variables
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

## 7. Live Project
- Frontend: Add Netlify URL here
- Backend: Add Render URL here

## System Architecture Overview
The system follows a client-server architecture, where the frontend communicates with the backend through RESTful APIs and real-time sockets.
- The frontend handles user interaction and presentation logic.
- The backend processes business logic, authentication, and communication.
- The database manages persistent data storage.

This layered architecture ensures scalability, maintainability, and modular development.

## 8. Project Structure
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


## 9. Screenshots
- Landing page and login interface
- User dashboard and complaint feed
- Complaint submission interface
- Map-based visualization and trending view
- Organization dashboard
- Administrative dashboard and analytics

## 10. Future Enhancements
The following improvements can be considered for future development:
- Development of a dedicated mobile application
- Advanced search and filtering mechanisms
- Enhanced security features (e.g., two-factor authentication, audit logging)
- AI-based complaint classification and prioritization
- Advanced analytics and predictive reporting

## 11. Authors
- Student Name: Aaditya Sigdel
- Program: BSc (Hons) Computing
- Institution: Itahari International College

## 12. License
This project has been developed for academic purposes as part of a Final Year Project.
