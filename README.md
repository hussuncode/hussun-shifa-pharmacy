# Hussun-Shifa Pharmacy — Clinical & Bioinformatics Store

A full-stack online pharmacy web application built with **PostgreSQL 18 (Docker)**, **FastAPI + SQLModel + Alembic**, and **HTML + Tailwind CSS + Plain JavaScript**.  
In addition to core pharmacy operations, it integrates **bioinformatics & pharmacogenomics (PGx)** data—including WHO ATC codes, DrugBank IDs, PubChem CIDs, UniProt molecular targets, gene-variant dosing rules, and real-time drug-drug interaction checks.

---

## Project Structure

```text
hussun-shifa-pharmacy/
├── hussun-shifa-db/         # PostgreSQL 18 Docker setup, schema & seed SQL
├── hussun-shifa-api/        # FastAPI + SQLModel backend + Alembic migrations
└── hussun-shifa-frontend/   # Responsive Tailwind CSS + plain JS storefront
```

---

## Database Schema Highlights (12 Tables)

- **Core Pharmacy (8):** `categories`, `manufacturers`, `medicines`, `customers`, `prescriptions`, `orders`, `order_items`, `soft_deleted_items`
- **Bioinformatics & PGx (4):** `molecular_targets` (UniProt + pathways), `medicine_targets`, `drug_interactions`, `pharmacogenomics` (`CYP2C19`, `CYP2D6`, `SLCO1B1`, `CYP2C9`)

---

## How to Run Locally

### 1. Start PostgreSQL in Docker (`port 5434`)
```powershell
cd hussun-shifa-db
docker compose up -d
```
**DBeaver Connection:** Host `localhost` | Port `5434` | Database `hussun_shifa` | User `postgres` | Password `postgres`

### 2. Run Alembic Migrations & Start FastAPI (`port 8000`)
```powershell
cd hussun-shifa-api
uv sync
uv run alembic upgrade head
uv run fastapi dev
```
Interactive API Docs: **http://127.0.0.1:8000/docs**

### 3. Open the Frontend (`port 5500`)
Open `hussun-shifa-frontend/index.html` using VS Code **Live Server** at **http://127.0.0.1:5500**.

---

## Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `ayesha@example.com` | `demo123` |
| **Pharmacist Admin** | `admin@hussunshifa.com` | `admin123` |

*(You can also register a new customer account directly on the first page.)*

---

## Quick Feature Walkthrough

1. **Bioinformatics & PGx Profile:** Click **Bio / PGx** on any medicine card (e.g., **Plavix 75mg**) to view its UniProt molecular target (`P2RY12`), `CYP2C19*2` pharmacogenomics dosing rule, and drug interactions.
2. **Real-Time Cart Drug-Interaction Check:** Add **Plavix 75mg** and **Risek 20mg** to the cart to trigger an automatic **SEVERE CYP2C19 interaction alert** before checkout.
3. **Rx Prescription Verification:** Add **Augmentin 625mg** (`Rx Required`) to the cart—an amber **Prescription Required** form appears and links a new `prescriptions` record to the order.
4. **Admin Inventory, Soft-Delete & Restore:** Sign in as Admin to add categories/medicines, update any order's status, soft-delete (archive) medicines to `soft_deleted_items`, and **Restore** them back to their original category.
