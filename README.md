# PrepWise - AI-Powered Mock-Interview Platform

PrepWise is a production-grade AI platform for mock interviews, featuring a modern glassmorphism UI and a robust MongoDB-backed backend.

## Features

- **AI-Powered Mock Interviews**: Realistic interview experience with WebRTC and AI-driven feedback.
- **Interview Templates**: Pre-configured templates for various roles (Software Engineer, PM, etc.).
- **Dashboard**: Track your progress, average scores, and recent interview performance.
- **Glassmorphism UI**: Beautiful, high-performance UI using Tailwind CSS and Framer Motion.

## Technical Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, Framer Motion.
- **Backend**: Node.js, Express, TypeScript, MongoDB (Mongoose).
- **Authentication**: JWT-based auth with Google OAuth support.

## Getting Started

### Prerequisites

- Node.js 20+
- MongoDB 7+

### Installation

1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Create a `.env` file in the root directory and add the following:
   ```env
   PORT=4000
   MONGO_URI=mongodb://localhost:27017/prepwise
   JWT_SECRET=your_jwt_secret_here
   GOOGLE_CLIENT_ID=your_google_client_id
   ```
4. Seed the database with initial data:
   ```bash
   npm run seed
   ```

### Running the Application

To start both the frontend and backend in development mode:
```bash
npm run dev:full
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

## Project Structure

- `src/server/`: Backend source code (Mongoose models, Express routes).
- `src/components/`: Reusable React components.
- `src/pages/`: Main application routes.
- `src/lib/`: Utilities and API clients.
- `scripts/`: Database migration and seeding scripts.

## Testing

Run tests for the backend DAO layers:
```bash
npm test
```
