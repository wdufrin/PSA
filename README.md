# Cloud SQL Network Scanner (PSA & PSC)

A modern web application to scan and visualize **Private Service Access (PSA)** and **Private Service Connect (PSC)** configurations for Cloud SQL instances in Google Cloud.

![Dashboard Preview](frontend/public/vite.svg) (*Replace with actual screenshot if available*)

## Features
- 🔍 **Scan by Project ID**: Instantly fetch Cloud SQL instances.
- 🛡️ **PSA Inspection**: Check if Private Service Access is enabled and in use (active IP).
- 🔗 **PSC Inspection**: Check if Private Service Connect is enabled and see allowed projects.
- 📊 **CSV Export**: Download the scan results for reporting.
- 🎨 **Cyber/Space Theme**: A fun, professional, and responsive UI.

## Prerequisites
- **Google Cloud SDK**: You must be authenticated to query the APIs.
    ```bash
    gcloud auth application-default login
    ```
- **Python**: v3.10+
- **Node.js**: v18+

## Installation & Running

### 1. Backend (FastAPI)
The backend proxies requests to Google Cloud `sqladmin` API using your local credentials.

```bash
cd backend

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run the server (Port 8000)
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend (React + Vite)
The frontend is a fast, responsive React app.

```bash
cd frontend

# Install dependencies
npm install

# Run the development server (Port 5173)
npm run dev
```

## Usage
1.  Ensure both servers are running.
2.  Open **http://localhost:5173**.
3.  Enter a **Google Cloud Project ID** in the search bar.
4.  View the table of instances and their network statuses.
5.  Click **Export CSV** to save the data.

## Tech Stack
- **Frontend**: React, TypeScript, Tailwind CSS (v4), Framer Motion, Lucide React.
- **Backend**: Python, FastAPI, Google API Client (`google-api-python-client`).

## Reference Commands
This application mimics the logic of the following `gcloud` commands:

### List Cloud SQL with Private Network
```bash
gcloud sql instances list \
  --project=YOUR_PROJECT_ID \
  --format="table(name, settings.ipConfiguration.privateNetwork)" \
  --filter="settings.ipConfiguration.privateNetwork:*"
```

### Inspect PSC Configuration
```bash
gcloud sql instances describe INSTANCE_NAME \
  --project=YOUR_PROJECT_ID \
  --format="json(settings.ipConfiguration.pscConfig)"
```
