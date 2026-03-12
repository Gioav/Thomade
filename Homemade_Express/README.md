# Homemade Express

A full-stack e-commerce platform for homemade and handcrafted products. Features a backend API with web scraping, AI image analysis, and Stripe payment integration, plus separate React frontends for buyers and producers.

## Project Structure

```
├── backend/              # Express.js API server
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Express middleware
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic (AI, scraping, payments)
│   ├── migrations/      # Database migrations
│   ├── utils/           # Database and logger utilities
│   └── config.js        # Configuration and environment validation
│
└── frontend/
    ├── client/          # Buyer-facing React app
    └── producer/        # Producer/seller React app
```

## Prerequisites

- **Node.js** v16+ and npm
- **PostgreSQL** database
- **Stripe account** (for payment processing)

## Installation

### 1. Clone the Repository

```bash
cd /path/to/Homemade_Express
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
cd ..
```

### 3. Install Frontend Dependencies

```bash
# Install client (buyer app)
cd frontend/client
npm install
cd ../..

# Install producer (seller app)
cd frontend/producer
npm install
cd ../..
```

## Configuration

### Backend Environment Setup

Create a `.env` file in the `backend/` directory with the following variables:

```env
# Database Configuration
DB_USER=your_postgres_user
DB_PASSWORD=your_postgres_password
DB_NAME=homemade_express
DB_HOST=localhost
DB_PORT=5432

# Server Configuration
PORT=5000

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Database Setup

1. **Create PostgreSQL Database**
   ```bash
   createdb homemade_express
   ```

2. **Run Migrations**
   ```bash
   cd backend
   node migrations/01_add_tags_and_status.js
   cd ..
   ```

## Running the Application

### Option 1: Run All Services (Sequential)

**Terminal 1 - Start Backend Server:**
```bash
cd backend
npm install  # if not already done
node index.js
```

The backend will start on `http://localhost:5000`

**Terminal 2 - Start Client (Buyer App):**
```bash
cd frontend/client
npm start
```

Client will open at `http://localhost:3000`

**Terminal 3 - Start Producer App:**
```bash
cd frontend/producer
npm start
```

Producer app will open at `http://localhost:3001`

### Option 2: Development Mode with Auto-Reload

**Backend with nodemon** (auto-restarts on file changes):
```bash
cd backend
npm install nodemon --save-dev  # if not already installed
npx nodemon index.js
```

## Available Scripts

### Backend
- `node index.js` - Start the server

### Frontend (Client & Producer)
- `npm start` - Run the development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App (cannot be undone)

## API Endpoints

The backend API exposes the following main route groups:

- `/api/products` - Product management
- `/api/sellers` - Seller/producer management
- `/api/sessions` - Session/authentication
- `/api/webhook` - Stripe webhook handler

## Technology Stack

### Backend
- **Framework:** Express.js 5.2.1
- **Database:** PostgreSQL
- **Payments:** Stripe
- **Web Scraping:** Puppeteer
- **AI/ML:** TensorFlow.js (MobileNet for image analysis)
- **Scheduling:** node-cron
- **HTTP Client:** Axios
- **CORS:** Enabled for frontend communication

### Frontend
- **Framework:** React 19.2.4
- **Routing:** React Router 7.13.1
- **HTTP Client:** Axios
- **Testing:** Jest, React Testing Library
- **Build Tool:** Create React App

## Troubleshooting

### Port Already in Use
If port 5000 (backend) or 3000/3001 (frontend) is already in use:

**Backend:**
```bash
cd backend
PORT=5001 node index.js
```

**Frontend (client):**
```bash
cd frontend/client
PORT=3000 npm start
```

**Frontend (producer):**
```bash
cd frontend/producer
PORT=3001 npm start
```

### Database Connection Error
- Verify PostgreSQL is running
- Check that `.env` credentials match your PostgreSQL setup
- Ensure the database `homemade_express` exists

### Missing Environment Variables
The backend will exit if required env vars are missing. Check the error message and add the missing variables to `.env`.

## Development Notes

- Backend uses CORS to accept requests from frontend apps
- The FRONTEND_URL environment variable should match your frontend host/port
- Stripe webhook handler requires raw body parsing for signature verification
- Database migrations are applied manually via `node migrations/filename.js`

## License

ISC
