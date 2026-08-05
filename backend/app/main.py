from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.database import engine
from app.routers import (
    users,
    auth,
    complaints,
    images,
    admin,
    notifications,
    rewards,
)

app = FastAPI()

# CORS
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/static", StaticFiles(directory="static"), name="static")


@app.get("/")
def home():
    return {"message": "Welcome to CivicNetra Backend 🚀"}


@app.get("/test-db")
def test_database():
    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {"message": "Database Connected Successfully ✅"}
    except Exception as e:
        return {"error": str(e)}


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(complaints.router)
app.include_router(images.router)
app.include_router(admin.router)
app.include_router(notifications.router)
app.include_router(rewards.router)