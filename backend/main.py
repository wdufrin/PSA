from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from services import PSAService

app = FastAPI(title="PSA Dashboard API", version="0.1.0")

# Allow CORS for local development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

psa_service = PSAService()

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.get("/api/projects/{project_id}/sql-psa")
async def get_project_sql_psa(project_id: str):
    return psa_service.get_sql_instances(project_id)
