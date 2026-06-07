# InvenFlow – Inventory & Order Management System

A full-stack Inventory & Order Management System built with React, FastAPI, and PostgreSQL.

## Tech Stack
- **Frontend**: React 18, React Router, Axios
- **Backend**: Python, FastAPI, SQLAlchemy
- **Database**: PostgreSQL 15
- **Containerization**: Docker + Docker Compose

---

## Local Development (Docker)

### Prerequisites
- Docker Desktop installed

### Steps

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd inventory-app

# 2. Copy env file
cp .env.example .env
# Edit .env with a secure password

# 3. Start all services
docker compose up --build

# 4. Open the app
# Frontend: http://localhost:3000
# Backend API docs: http://localhost:8000/docs
```

---

## Deployment

### Backend → Render

1. Push code to GitHub
2. Go to [render.com](https://render.com) → New Web Service
3. Connect your GitHub repo
4. Set **Root Directory** to `backend`
5. Set **Build Command**: `pip install -r requirements.txt`
6. Set **Start Command**: `uvicorn main:app --host 0.0.0.0 --port $PORT`
7. Add Environment Variable:
   - `DATABASE_URL` → (get from Render PostgreSQL addon or Supabase)
8. Deploy!

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Connect your GitHub repo
3. Set **Root Directory** to `frontend`
4. Add Environment Variable:
   - `REACT_APP_API_URL` → your Render backend URL (e.g. `https://your-app.onrender.com`)
5. Deploy!

### Docker Hub (Backend Image)

```bash
# Build and push backend image
docker build -t yourdockerhubusername/inventory-backend:latest ./backend
docker push yourdockerhubusername/inventory-backend:latest
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /dashboard | Summary stats |
| POST | /products | Create product |
| GET | /products | List products |
| GET | /products/{id} | Get product |
| PUT | /products/{id} | Update product |
| DELETE | /products/{id} | Delete product |
| POST | /customers | Create customer |
| GET | /customers | List customers |
| GET | /customers/{id} | Get customer |
| DELETE | /customers/{id} | Delete customer |
| POST | /orders | Create order |
| GET | /orders | List orders |
| GET | /orders/{id} | Get order |
| DELETE | /orders/{id} | Delete order |

Full interactive docs at `/docs` (Swagger UI).

---

## Business Rules Implemented
- Product SKU must be unique
- Customer email must be unique
- Product quantity cannot go negative
- Orders fail if stock is insufficient
- Placing an order auto-reduces stock
- Order total is calculated by the backend
