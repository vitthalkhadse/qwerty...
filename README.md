<div align="center">

# qwerty

### Goodies for school and college life — a full-stack, cloud-native e-commerce platform

Tees, hoodies, caps, bottles and bags for students, built as **microservices** and delivered to **AWS EKS** with **Terraform**, **GitHub Actions**, **Argo CD (GitOps)**, **Prometheus** and **Grafana**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?logo=nodedotjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-EKS_1.34-326CE5?logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-IaC-844FBA?logo=terraform&logoColor=white)
![Argo CD](https://img.shields.io/badge/Argo_CD-GitOps-EF7B4D?logo=argo&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white)
![Prometheus](https://img.shields.io/badge/Prometheus-Metrics-E6522C?logo=prometheus&logoColor=white)
![Grafana](https://img.shields.io/badge/Grafana-Dashboards-F46800?logo=grafana&logoColor=white)

</div>

---

## Table of Contents

1. [Overview](#1-overview)
2. [Screenshots](#2-screenshots)
3. [Features](#3-features)
4. [Architecture](#4-architecture)
5. [Tech Stack](#5-tech-stack)
6. [Repository Structure](#6-repository-structure)
7. [Microservices](#7-microservices)
8. [Database Design](#8-database-design)
9. [Frontend](#9-frontend)
10. [Getting Started (Local)](#10-getting-started-local)
11. [Cloud Deployment — Step by Step](#11-cloud-deployment--step-by-step)
12. [CI/CD Pipeline](#12-cicd-pipeline)
13. [Observability](#13-observability)
14. [AIOps Assistant (Kira)](#14-aiops-assistant-kira)
15. [Issues Faced and Solutions](#15-issues-faced-and-solutions)
16. [Security Notes and Known Limitations](#16-security-notes-and-known-limitations)
17. [Troubleshooting](#17-troubleshooting)
18. [Roadmap](#18-roadmap)
19. [Author](#19-author)

---

## 1. Overview

**qwerty** is an online store that sells goodies and merchandise for school and college students: t-shirts, hoodies, caps, water bottles and bags, all carrying the qwerty mark.

The project is more than a web shop. It is an end-to-end example of how a modern application is **designed, containerised, provisioned, delivered and monitored**:

| Area | What the project demonstrates |
|------|-------------------------------|
| Application | React single-page app talking to a Node.js/TypeScript microservice backend through an API gateway |
| Data | One PostgreSQL server with a separate database per service |
| Containers | Multi-stage Docker builds, Docker Compose for local development |
| Infrastructure as Code | Terraform modules for VPC, EKS, ECR, Argo CD and the monitoring stack |
| CI | GitHub Actions builds every image and pushes it to Amazon ECR |
| CD (GitOps) | The pipeline commits new image tags to Git, Argo CD syncs the cluster from Git |
| Observability | Prometheus metrics from every service, Grafana dashboards, ServiceMonitor on Kubernetes |
| AIOps | An AI SRE assistant ("Kira") built with AWS Bedrock Agents and Lambda that diagnoses incidents |

---

## 2. Screenshots

### Home page

<p align="center">
  <img src="docs/screenshots/home.png" alt="qwerty home page" width="900">
</p>

### Product listing and product detail

<p align="center">
  <img src="docs/screenshots/products.png" alt="Product listing with filters" width="440">
  <img src="docs/screenshots/product-detail.png" alt="Product detail page" width="440">
</p>

### Mobile view

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile layout" width="260">
</p>

> The interface uses a hand-made, sticker-style design: paper background, flat brand colours (ink, green, sky blue, sun yellow), thick outlines with hard offset shadows, polaroid-style product photos and handwritten notes.

---

## 3. Features

**Storefront**
- Home page with featured products and category shortcuts
- Product listing with search, sorting, price range and category filters, grid and list views
- Product detail page with price, discount, stock status and add-to-cart
- Shopping cart with quantity controls, shipping and tax calculation (free shipping above $50)
- Checkout with delivery address and cash-on-delivery order placement
- Order history for the signed-in user
- Registration, login and profile pages
- Fully responsive layout (desktop, tablet, phone)

**Backend**
- API gateway as the single public entry point
- Independent services for authentication, products, orders and users
- Per-service PostgreSQL databases
- Health and Prometheus `/metrics` endpoints on every service
- Parameterised SQL queries and a whitelist for sort columns (no SQL injection through query parameters)

**Platform**
- One-command local environment with Docker Compose
- Reproducible AWS infrastructure with Terraform
- Automated image build, push and manifest update with GitHub Actions
- Declarative deployment with Argo CD and Kustomize
- Cluster and application monitoring with kube-prometheus-stack
- AI-assisted incident diagnosis with AWS Bedrock

---

## 4. Architecture

### 4.1 System architecture

```mermaid
flowchart LR
    U([Student / Browser]) --> FE

    subgraph APP[Application - Docker Compose or Kubernetes namespace]
        FE[Frontend<br/>React build served by Nginx]
        GW[API Gateway<br/>Express + http-proxy-middleware<br/>:3001]
        AUTH[Auth Service<br/>:3002]
        PROD[Product Service<br/>:3003]
        ORD[Orders Service<br/>:3005]
        OSV[Order Service<br/>:3004]
        USR[User Service<br/>:3006]
    end

    FE -- "/api/*" --> GW
    GW -- "/api/auth" --> AUTH
    GW -- "/api/products" --> PROD
    GW -- "/api/orders" --> ORD
    GW -- "/api/users" --> USR
    ORD -- "product lookup" --> PROD
    OSV -- "product lookup" --> PROD
    USR -- "identity lookup" --> AUTH

    subgraph PG[PostgreSQL 15 - one server, four databases]
        D1[(auth_db)]
        D2[(products_db)]
        D3[(orders_db)]
        D4[(users_db)]
    end

    AUTH --> D1
    PROD --> D2
    ORD --> D3
    OSV --> D3
    USR --> D4

    PROM[Prometheus] -. scrapes /metrics .-> GW
    PROM -. scrapes /metrics .-> AUTH
    PROM -. scrapes /metrics .-> PROD
    PROM -. scrapes /metrics .-> ORD
    GRAF[Grafana] --> PROM
```

### 4.2 Request flow (example: placing an order)

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as Nginx (frontend)
    participant G as Gateway
    participant O as Orders Service
    participant P as Product Service
    participant DB as PostgreSQL (orders_db)

    B->>N: POST /api/orders
    N->>G: proxy /api/*
    G->>O: forward /orders
    O->>P: GET /products/{id} (price and stock check)
    P-->>O: product data
    O->>DB: INSERT order + order_items
    DB-->>O: saved rows
    O-->>G: 201 order created
    G-->>B: order confirmation
```

### 4.3 Cloud and GitOps architecture

```mermaid
flowchart TB
    DEV([Developer]) -- git push --> GH[(GitHub repository)]

    subgraph CI[GitHub Actions]
        B1[Build Docker images<br/>7 services in parallel]
        B2[Push to Amazon ECR<br/>tag = commit SHA]
        B3[Update image tags<br/>in gitops/k8s and commit]
        B1 --> B2 --> B3
    end

    GH -- manual run --> CI
    B3 -- commit --> GH

    subgraph AWS[AWS - us-east-1]
        ECR[(Amazon ECR<br/>7 repositories)]
        subgraph EKS[Amazon EKS cluster]
            ARGO[Argo CD]
            subgraph NS1[namespace: boutique]
                WL[Frontend, Gateway, Auth,<br/>Products, Orders, Users]
                DBPOD[(PostgreSQL StatefulSet<br/>EBS gp2 volume 10Gi)]
            end
            subgraph NS2[namespace: monitoring]
                KPS[kube-prometheus-stack<br/>Prometheus, Grafana, Alertmanager]
            end
        end
        BED[Bedrock Agent Kira<br/>+ 3 Lambda functions]
    end

    B2 --> ECR
    GH -- watches path gitops --> ARGO
    ARGO -- sync --> NS1
    ECR -- image pull --> WL
    KPS -. ServiceMonitor .-> WL
    BED -. reads logs, metrics, health .-> EKS
```

### 4.4 Design decisions

| Decision | Reason |
|----------|--------|
| API gateway in front of all services | One public entry point, simple CORS and security headers, services stay private |
| Database per service | Services own their data and can evolve independently |
| One PostgreSQL server for four databases | Keeps cost and resource usage low for a demo cluster |
| Git as the single source of truth (GitOps) | Every deployment is a commit; rollback is a `git revert` |
| Images tagged with the commit SHA | Immutable, traceable releases (no `latest` in production) |
| Terraform modules | Infrastructure is reviewable, repeatable and easy to destroy |
| Static frontend served by Nginx | Small image, fast delivery, Nginx also proxies `/api` to the gateway |

---

## 5. Tech Stack

| Layer | Tool / Technology | Purpose |
|-------|-------------------|---------|
| Frontend | React 19, TypeScript, React Router 7 | Single-page application and routing |
| UI | Material UI 7 (custom theme), Bricolage Grotesque, Caveat and Inter fonts | Component library and hand-made visual design |
| HTTP client | Axios | API calls, token handling, interceptors |
| Backend | Node.js 20, Express 4, TypeScript | Microservices |
| API gateway | http-proxy-middleware, Helmet, CORS | Routing and basic hardening |
| Authentication | bcryptjs, token-based demo auth, jsonwebtoken | Passwords and session tokens |
| Database | PostgreSQL 15 (`pg` driver) | Relational data |
| Metrics library | prom-client | Prometheus metrics from every service |
| Web server | Nginx (alpine) | Serves the React build and proxies `/api` |
| Containers | Docker, Docker Compose | Packaging and local orchestration |
| Orchestration | Kubernetes on Amazon EKS 1.34 | Production runtime |
| Config management | Kustomize | Groups and generates Kubernetes manifests |
| GitOps | Argo CD (Helm chart 6.7.0) | Continuous delivery from Git |
| CI | GitHub Actions | Build, push and manifest update |
| Registry | Amazon ECR (scan on push) | Private container images |
| IaC | Terraform (AWS, Kubernetes, Helm providers) | VPC, EKS, ECR, Argo CD, monitoring |
| Monitoring | Prometheus, Grafana, Alertmanager (kube-prometheus-stack 56.21.0) | Metrics, dashboards, alerts |
| Storage | Amazon EBS (gp2) with the EBS CSI driver and IRSA | Persistent PostgreSQL data |
| AIOps | AWS Bedrock Agents, AWS Lambda (Python 3.12), CloudWatch Logs, Streamlit, boto3 | AI incident assistant |
| Package managers | npm workspaces, pip | Dependencies |

---

## 6. Repository Structure

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml                      # Build, push to ECR, update manifests
│
├── gitops/                             # Everything Argo CD deploys
│   ├── kustomization.yml               # Entry point (Argo CD watches this folder)
│   └── k8s/
│       ├── namespace.yml               # namespace: boutique
│       ├── secrets.yml                 # DB credentials and connection strings
│       ├── argo-cd.yml                 # Argo CD Application definition
│       ├── backend/
│       │   ├── gateway.yml             # Deployment + Service
│       │   ├── auth.yml
│       │   ├── product-service.yml
│       │   ├── orders.yml
│       │   ├── order-service.yml
│       │   ├── user-service.yml
│       │   └── service-monitor.yml     # Prometheus ServiceMonitor
│       ├── frontend/
│       │   └── deployment.yml
│       └── database/
│           ├── statefulset.yml         # PostgreSQL + 10Gi EBS volume
│           ├── service.yml
│           ├── configmap.yml
│           ├── restore-job.yml         # Restores databases after Postgres is up
│           └── boutique_full.sql       # Database dump used by the restore job
│
└── projects/
    ├── Issues.md                       # Problems met during implementation
    ├── infrastructure/                 # Terraform
    │   ├── main.tf                     # Wires the modules together
    │   ├── provider.tf
    │   ├── variable.tf
    │   ├── terraform.tfvars            # Region, CIDRs, node group, ECR repos
    │   ├── outputs.tf
    │   └── modules/
    │       ├── vpc/                    # VPC, subnets, internet gateway, routes
    │       ├── eks/                    # Cluster, node group, IAM, OIDC, EBS CSI role
    │       ├── ecr/                    # One repository per service
    │       └── argocd/                 # Argo CD and kube-prometheus-stack (Helm)
    │
    ├── aiops-assistant/                # AI SRE assistant (Kira)
    │   ├── app.py                      # Streamlit chat UI
    │   ├── deploy.sh                   # Creates the Bedrock agent
    │   ├── setup-iam.sh                # Creates the IAM roles
    │   ├── lambda/
    │   │   ├── fetch_logs/             # CloudWatch Logs tool
    │   │   ├── fetch_metrics/          # Prometheus tool
    │   │   └── fetch_health/           # EKS health tool
    │   ├── schemas/                    # OpenAPI schemas for the agent tools
    │   └── scripts/generate_sample_data.py
    │
    └── qwerty-microservices/           # The application
        ├── docker-compose.yml          # Whole stack for local use
        ├── backend/
        │   ├── package.json            # Workspace helper scripts
        │   └── services/
        │       ├── gateway/            # API gateway            (port 3001)
        │       ├── auth/               # Authentication         (port 3002)
        │       ├── product-service/    # Catalogue              (port 3003)
        │       ├── order-service/      # Simple orders (JS)     (port 3004)
        │       ├── orders/             # Full orders (TS)       (port 3005)
        │       └── user-service/       # Profiles and addresses (port 3006)
        ├── frontend/
        │   ├── Dockerfile
        │   ├── nginx.conf
        │   ├── public/                 # logo, favicon, product-images/
        │   └── src/
        │       ├── App.tsx             # Theme and routes
        │       ├── components/         # Layout, ProductCard, Filterpanel, ...
        │       ├── context/            # AuthContext, CartContext
        │       ├── pages/              # Home, Products, ProductDetail, Cart,
        │       │                       # Checkout, Orders, Profile, Login, Register
        │       ├── services/           # Axios API clients
        │       └── types/
        ├── database/
        │   ├── init/
        │   │   ├── 10-create-databases.sh   # Creates the four databases
        │   │   └── 20-init-schema.sql       # Tables and seed data
        │   └── quick-seed.sql
        ├── prometheus/prometheus.yml   # Scrape configuration
        └── grafana/provisioning/
            └── datasources/            # Prometheus data source
```

---

## 7. Microservices

### 7.1 Service overview

| Service | Port | Language | Database | Responsibility |
|---------|------|----------|----------|----------------|
| **frontend** (Nginx) | 3000 locally / 80 in container | React + TypeScript | — | User interface, proxies `/api` to the gateway |
| **gateway** | 3001 | Express + TypeScript | — | Single entry point, routes requests to services, health and metrics |
| **auth** | 3002 | Express + TypeScript | `auth_db` | Registration, login, current user, token refresh |
| **product-service** | 3003 | Express + TypeScript | `products_db` | Product list with filters, sorting, pagination; product details; categories |
| **order-service** | 3004 | Express + JavaScript | `orders_db` (schema `order_service`) | Creates a basic order after validating the product |
| **orders** | 3005 | Express + TypeScript | `orders_db` | Full orders with line items, order history, order status updates |
| **user-service** | 3006 | Express + TypeScript | `users_db` | User profile, preferences and addresses |
| **postgres** | 5432 | PostgreSQL 15 | all four | Data storage |
| **prometheus** | 9090 | — | — | Metrics collection (Docker Compose) |
| **grafana** | 3007 | — | — | Dashboards (Docker Compose) |

### 7.2 API reference (through the gateway, base path `/api`)

| Area | Method | Path | Description |
|------|--------|------|-------------|
| Auth | POST | `/auth/register` | Create an account |
| Auth | POST | `/auth/login` | Sign in and receive a token |
| Auth | GET | `/auth/me` | Current user (Bearer token) |
| Auth | POST | `/auth/refresh` | Refresh the token |
| Products | GET | `/products` | List products. Query: `page`, `limit`, `sortBy`, `category`, `search`, `minPrice`, `maxPrice` |
| Products | GET | `/products/categories` | Categories with product counts |
| Products | GET | `/products/:id` | Single product |
| Orders | POST | `/orders` | Place an order (`items`, `shippingAddress`, `userId`) |
| Orders | GET | `/orders/my-orders` | Orders of a user (`userId` query) |
| Orders | GET | `/orders/:id` | Single order with items |
| Orders | PATCH | `/orders/:id/status` | Update order status |
| Users | GET | `/users/profile` | Read profile |
| Users | PUT | `/users/profile` | Update profile |
| Users | POST | `/users/addresses` | Add an address |

Example:

```bash
curl "http://localhost:3001/api/products?limit=4&sortBy=price"
```

### 7.3 Product images

Images are mapped by product name in `backend/services/product-service/src/routes/products.ts` (constant `IMAGE_CASE_SQL`) and stored in `frontend/public/product-images/`:

| Product name contains | Image file |
|-----------------------|------------|
| `shirt` | `t-shirt.jpg` |
| `hoodie` | `huddy.jpg` |
| `cap` | `cap.jpg` |
| `bag` | `bag.jpg` |
| `bottle` | `bottle.jpg` |
| anything else | `placeholder.jpg` |

---

## 8. Database Design

Four databases live on one PostgreSQL server. They are created by `database/init/10-create-databases.sh`; tables and seed data come from `20-init-schema.sql`.

| Database | Tables | Notes |
|----------|--------|-------|
| `auth_db` | `users` | Email, password hash, name, role |
| `products_db` | `categories`, `products`, `product_images` | Categories: Clothing, Accessories, Bags, Drinkware, Stationery |
| `orders_db` | `orders`, `order_items` | Order total, status, payment status, shipping address (JSON text) |
| `users_db` | `users`, `user_preferences`, `addresses` | Profile data, currency/language preferences, saved addresses |

```mermaid
erDiagram
    categories ||--o{ products : contains
    products ||--o{ product_images : has
    orders ||--|{ order_items : includes

    categories {
        uuid id PK
        varchar name
        text description
    }
    products {
        uuid id PK
        varchar name
        varchar slug
        decimal price
        decimal compare_price
        int inventory_quantity
        uuid category_id FK
    }
    orders {
        uuid id PK
        varchar user_id
        decimal total_amount
        varchar status
        varchar payment_status
        text shipping_address
    }
    order_items {
        uuid id PK
        uuid order_id FK
        varchar product_id
        int quantity
        decimal price
    }
```

Seed products: **Classic T-Shirt**, **Campus Hoodie**, **Snapback Cap**, **Campus Bag**, **Steel Bottle**.

---

## 9. Frontend

### 9.1 Routes

| Route | Page | Access |
|-------|------|--------|
| `/` | Home | Public |
| `/products` | Product listing with filters | Public |
| `/products/:id` | Product detail | Public |
| `/cart` | Shopping cart | Public |
| `/checkout` | Delivery details and place order | Signed-in users |
| `/orders` | Order history | Signed-in users |
| `/profile` | Profile | Signed-in users |
| `/login`, `/register` | Authentication | Public |

### 9.2 State and data flow

- `AuthContext` keeps the signed-in user and token and exposes `login`, `register` and `logout`.
- `CartContext` keeps cart items, quantity helpers and the cart total.
- `services/*` wrap Axios calls and **normalise backend responses** (for example `image_url` becomes `imageUrl`, price strings become numbers).
- `ProtectedRoute` redirects anonymous users to `/login`.

### 9.3 Design system

| Token | Value |
|-------|-------|
| Ink | `#182028` |
| Paper background | `#F6F1E7` with a subtle dot pattern |
| Green | `#4CC38A` |
| Sky blue | `#8EC5F0` |
| Sun yellow | `#FFD25E` |
| Headings | Bricolage Grotesque |
| Body | Inter |
| Handwritten notes | Caveat |
| Signature style | 2px ink outlines, hard offset shadows, slightly tilted cards, no gradients |

---

## 10. Getting Started (Local)

### 10.1 Prerequisites

| Tool | Version | Needed for |
|------|---------|------------|
| Docker Desktop (or Docker Engine + Compose v2) | Recent | Running the full stack |
| Node.js | 20 or newer | Building the frontend, running services without Docker |
| Git | Any | Cloning the repository |

### 10.2 Run everything with Docker Compose

```bash
# 1. Clone
git clone https://github.com/<your-username>/<your-repo>.git
cd <your-repo>/projects/qwerty-microservices

# 2. Start Docker Desktop and wait until the engine is running

# 3. Build the frontend once (Nginx serves the ./frontend/build folder)
cd frontend
npm install --legacy-peer-deps
npm run build
cd ..

# 4. Start the whole stack (first run downloads images and can take a few minutes)
docker compose up --build -d

# 5. Check that everything is healthy
docker compose ps
```

Open the application:

| What | URL |
|------|-----|
| Store | http://localhost:3000 |
| API gateway | http://localhost:3001/api/products |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3007 (user `admin`, password `admin`) |

To sign in, use any e-mail address with the password `demo` (demo authentication mode).

To reset the databases and load the seed data again:

```bash
docker compose down -v
docker compose up --build -d
```

### 10.3 Run services without Docker (development)

```bash
# PostgreSQL must be running on localhost:5432 with the four databases created
cd projects/qwerty-microservices
npm install --legacy-peer-deps      # installs all workspaces
cd frontend && npm start            # React dev server on http://localhost:3000
```

Each backend service can be started from its own folder with `npm run dev`, using the variables in its `.env` file (for example `PORT` and `DATABASE_URL`).

### 10.4 Add a new product and its photo

1. Put the photo in `frontend/public/product-images/` (JPG, around 900 px wide, under 500 KB), for example `notebook.jpg`.
2. Add one line to `IMAGE_CASE_SQL` in `backend/services/product-service/src/routes/products.ts`:
   ```sql
   WHEN p.name ILIKE '%notebook%' THEN '/product-images/notebook.jpg'
   ```
3. Insert the product into `products_db` (or add it to `database/init/20-init-schema.sql` and recreate the database).
4. Copy the photo to `frontend/build/product-images/` (or rebuild the frontend) and rebuild the product service: `docker compose up --build -d`.

---

## 11. Cloud Deployment — Step by Step

This section takes you from an empty AWS account to the application running on EKS.

### Step 1 — Prerequisites

| Requirement | Notes |
|-------------|-------|
| AWS account | Permissions for VPC, EKS, EC2, IAM, ECR |
| AWS CLI v2 | `aws configure` with an access key |
| Terraform | 1.5 or newer |
| kubectl | Matches the cluster version (1.34) |
| Helm (optional) | Only for manual inspection |
| GitHub repository | A fork or copy of this repository |

### Step 2 — Add GitHub secrets

In **Settings > Secrets and variables > Actions**, create:

| Secret | Value |
|--------|-------|
| `AWS_ACCESS_KEY_ID` | Access key of an IAM user that can push to ECR |
| `AWS_SECRET_ACCESS_KEY` | Matching secret key |
| `AWS_REGION` | `us-east-1` |
| `AWS_ACCOUNT_ID` | Your 12-digit AWS account ID |

### Step 3 — Provision the infrastructure with Terraform

```bash
cd projects/infrastructure
terraform init
terraform plan
terraform apply
```

What gets created:

| Module | Resources |
|--------|-----------|
| `vpc` | VPC `10.1.0.0/16`, three public subnets in `us-east-1a/b/c`, internet gateway, route table |
| `eks` | EKS cluster (Kubernetes 1.34), managed node group (`m7i-flex.large`, on-demand, min 1 / desired 1 / max 2, 30 GB disk), IAM roles and policies, OIDC provider, IAM role for the EBS CSI driver (IRSA) |
| `ecr` | Seven private repositories (`frontend`, `gateway`, `auth`, `orders`, `order-service`, `product-service`, `user-service`) with scan on push |
| `argocd` | Namespaces `argocd` and `monitoring`, Argo CD (Helm chart 6.7.0), kube-prometheus-stack (Helm chart 56.21.0) |

Terraform takes roughly 15 to 20 minutes, mostly for the EKS cluster.

### Step 4 — Connect kubectl to the cluster

```bash
aws eks update-kubeconfig --region us-east-1 --name eks-cluster
kubectl get nodes
kubectl get pods -n argocd
kubectl get pods -n monitoring
```

### Step 5 — Replace the account placeholder in the manifests (one time)

The manifests in `gitops/k8s/` use `<AWS_ACCOUNT_ID>` instead of a real account number. Replace it with your account ID once, so the pipeline in Step 6 can update the image tags automatically:

```bash
# Linux / macOS / Git Bash
grep -rl "<AWS_ACCOUNT_ID>" gitops | xargs sed -i "s/<AWS_ACCOUNT_ID>/123456789012/g"
git add gitops && git commit -m "chore: set AWS account id" && git push
```

### Step 6 — Build and push the images (GitHub Actions)

1. Open the **Actions** tab, choose **qwerty CI Pipeline** and click **Run workflow**.
2. The pipeline builds seven images in parallel, pushes them to ECR with the commit SHA as the tag, and then commits the new tags to `gitops/k8s/`.
3. Check ECR: every repository should now contain an image tagged with the commit SHA.

### Step 7 — Point Argo CD at your repository

Edit `gitops/k8s/argo-cd.yml` and set `repoURL` to **your** repository, then push the change:

```yaml
spec:
  source:
    repoURL: 'https://github.com/<your-username>/<your-repo>.git'
    targetRevision: main
    path: gitops
```

Log in to Argo CD and register the application:

```bash
# Initial admin password
kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath="{.data.password}" | base64 -d

# Open the UI on https://localhost:8080 (user: admin)
kubectl -n argocd port-forward svc/argocd-server 8080:80

# Create the application
kubectl apply -f gitops/k8s/argo-cd.yml
```

In the Argo CD UI open the **boutique** application and click **Sync**. (Automatic sync is available in `argo-cd.yml` as a commented block: enable `automated`, `prune` and `selfHeal` if you want fully hands-off deployments.)

### Step 8 — Restore the databases (after PostgreSQL is running)

The restore job must run **after** the PostgreSQL pod is ready (see [Issues Faced](#15-issues-faced-and-solutions)).

```bash
kubectl -n boutique get pods -w                     # wait until boutique-postgres-0 is 1/1 Running
kubectl apply -f gitops/k8s/database/restore-job.yml
kubectl -n boutique logs job/boutique-db-restore    # should end with "Restore completed."
```

If the job fails because Postgres was not ready, delete it and apply it again:

```bash
kubectl -n boutique delete job boutique-db-restore
kubectl apply -f gitops/k8s/database/restore-job.yml
```

Restart the services so they reconnect to the freshly created databases:

```bash
kubectl -n boutique rollout restart deployment
```

### Step 9 — Verify the deployment

```bash
kubectl -n boutique get pods
kubectl -n boutique get svc

# Open the store
kubectl -n boutique port-forward svc/frontend 8081:80
# then browse to http://localhost:8081
```

All services use `ClusterIP`. To expose the store publicly, change the `frontend` Service type to `LoadBalancer` (or add an Ingress), then read the address with `kubectl -n boutique get svc frontend`.

### Step 10 — Open the dashboards

```bash
# Grafana
kubectl -n monitoring port-forward svc/kube-prometheus-stack-grafana 3000:80
# Prometheus
kubectl -n monitoring port-forward svc/kube-prometheus-stack-prometheus 9090:9090
```

Retrieve the Grafana admin password:

```bash
kubectl -n monitoring get secret kube-prometheus-stack-grafana -o jsonpath="{.data.admin-password}" | base64 -d
```

### Step 11 — Clean up (avoid AWS charges)

```bash
# Remove load balancers created by Kubernetes services first (if any)
kubectl delete -f gitops/k8s/argo-cd.yml
cd projects/infrastructure
terraform destroy
```

---

## 12. CI/CD Pipeline

The workflow lives in `.github/workflows/ci.yml` and is started manually (`workflow_dispatch`).

```mermaid
flowchart LR
    A[Run workflow] --> B[build-and-push<br/>matrix of 7 services]
    B --> C[Configure AWS credentials]
    C --> D[Login to Amazon ECR]
    D --> E[docker build]
    E --> F[docker push<br/>tag = commit SHA]
    F --> G[update-manifests job]
    G --> H[sed: replace image tags<br/>in gitops/k8s]
    H --> I[git commit and push]
    I --> J[Argo CD detects the change<br/>and syncs the cluster]
```

| Stage | Details |
|-------|---------|
| Trigger | Manual run from the Actions tab |
| Build matrix | `auth`, `gateway`, `orders`, `order-service`, `product-service`, `user-service`, `frontend` |
| Build context | `projects/qwerty-microservices/backend/services/<service>` or `projects/qwerty-microservices/frontend` |
| Image name | `<account>.dkr.ecr.<region>.amazonaws.com/<service>:<commit-sha>` |
| Manifest update | `sed` rewrites the image tag in `gitops/k8s/backend/<service>.yml` and `gitops/k8s/frontend/deployment.yml` |
| Commit | `ci: update image tags to <sha>` pushed by `github-actions` |
| Deployment | Argo CD pulls the new commit and rolls out the new pods |

A rollback is a normal Git operation: revert the commit that changed the image tags and sync Argo CD.

---

## 13. Observability

### 13.1 Metrics

Every service exposes Prometheus metrics on `/metrics` through `prom-client`.

| Environment | How metrics are collected |
|-------------|---------------------------|
| Docker Compose | `prometheus/prometheus.yml` scrapes `gateway:3001`, `auth:3002`, `product-service:3003`, `order-service:3004`, `orders:3005`, `user-service:3006` every 15 seconds. Grafana reads from Prometheus through `grafana/provisioning/datasources`. |
| Kubernetes | `kube-prometheus-stack` is installed by Terraform. `gitops/k8s/backend/service-monitor.yml` tells Prometheus to scrape the gateway service (`/metrics`, every 15 s) in the `boutique` namespace. |

### 13.2 What you can monitor

| Layer | Examples |
|-------|----------|
| Cluster | Node CPU and memory, pod count, pod restarts |
| Application | Request counts, latency, status codes (HTTP metrics) |
| Database | Pod health and volume usage |

---

## 14. AIOps Assistant (Kira)

`projects/aiops-assistant` contains an AI-powered SRE assistant. Kira diagnoses production incidents by querying CloudWatch Logs, Prometheus metrics and EKS health, then answers with the root cause, evidence and a fix recommendation.

```mermaid
flowchart TB
    UI[Streamlit chat UI<br/>app.py] --> AG[AWS Bedrock Agent - Kira]
    AG --> L1[Lambda: fetch_logs<br/>CloudWatch Logs]
    AG --> L2[Lambda: fetch_metrics<br/>Prometheus endpoint]
    AG --> L3[Lambda: fetch_health<br/>EKS cluster and node groups]
```

| Step | Action |
|------|--------|
| 1 | Run `setup-iam.sh` to create the roles `aiops-lambda-role` and `aiops-bedrock-agent-role` |
| 2 | Create three Lambda functions (Python 3.12, 30 s timeout) from the code in `lambda/` |
| 3 | Set `PROMETHEUS_URL` in `fetch_metrics` and `fetch_health` (Prometheus must be reachable, for example through a LoadBalancer service) |
| 4 | Run `deploy.sh` to create the Bedrock agent with the three action groups defined by the OpenAPI schemas in `schemas/` |
| 5 | Copy `.env.example` to `.env` and set `BEDROCK_AGENT_ID`, `BEDROCK_AGENT_ALIAS_ID` and `AWS_REGION` |
| 6 | `pip install -r requirement.txt` and start the UI with `streamlit run app.py` |

---

## 15. Issues Faced and Solutions

| # | Area | Problem | Root cause | Solution |
|---|------|---------|------------|----------|
| 1 | Infrastructure | "Too many pods" when replicas were increased | A `t3.medium` node supports only 17 pods, and system pods, Argo CD and monitoring use many of them | Moved to a larger instance type (a `t3.large` supports 35 pods; the current configuration uses `m7i-flex.large`) |
| 2 | Infrastructure | EBS volume could not be attached | On EKS 1.32 and later the EBS CSI driver needs an IAM role for service accounts (IRSA) | Added the OIDC provider and an IRSA role with `AmazonEBSCSIDriverPolicy` in the `eks` module |
| 3 | Database | Products page returned "not found"; `products_db` did not exist | A new EBS volume contains a `lost+found` folder, so PostgreSQL treated the data directory as non-empty and skipped the init scripts | Added a separate restore Job that loads the SQL dump after PostgreSQL is running |
| 4 | Database | Restore job failed on first apply | The job started before PostgreSQL was ready | Apply the job only when the pod is ready; delete and re-apply if it fails |
| 5 | Monitoring | Application metrics were missing in Kubernetes (they worked in Docker Compose) | No ServiceMonitor pointed at the application | Added a ServiceMonitor with the `/metrics` path and a named `http` port on the gateway service |
| 6 | Frontend | Blank page after deploy | The layout component rendered `children` instead of the router `<Outlet />`, so no page was ever displayed | Replaced it with `<Outlet />` |
| 7 | Frontend | No way to buy a product | The cart linked to `/checkout`, which did not exist | Added a checkout page that posts the order to the orders service |
| 8 | Backend | `/products/categories` returned "product not found" | The `/:id` route was declared before `/categories`, so it captured the request | Moved the `/categories` route above `/:id` |
| 9 | Backend | Orders failed with a database error | The `payment_status` column was missing and `user_id` was typed as UUID | Added the column and changed `user_id` to `VARCHAR` |
| 10 | Docker | Image build failed on Linux | The file was named `dockerfile` while Compose expected `Dockerfile` | Renamed the file |
| 11 | Docker | Grafana had no data source | The provisioning folder was called `dataset`; Grafana reads only `datasources` | Renamed the folder |

More background is in [`projects/Issues.md`](projects/Issues.md).

---

## 16. Security Notes and Known Limitations

This project is built for learning and demonstration. Before using any part of it in production, address the following:

| Topic | Current state | Recommendation |
|-------|---------------|----------------|
| Authentication | Demo mode: any e-mail with the password `demo` signs in, and the token is the user ID | Use real password verification and signed JWTs with expiry |
| Secrets | Database credentials are stored in `gitops/k8s/secrets.yml` and `.env` files | Use AWS Secrets Manager with External Secrets, Sealed Secrets or SOPS; rotate every credential that was ever committed |
| Network exposure | All Kubernetes services are `ClusterIP` | Add an Ingress with TLS (AWS Load Balancer Controller + ACM) |
| Payments | Cash on delivery only | Integrate a payment provider |
| Currency | Prices are shown in USD (`$`) | Add a configurable currency such as INR |
| Database | Single PostgreSQL instance with one replica | Use Amazon RDS with backups and Multi-AZ |
| Images | `force_delete` is enabled on ECR repositories and tags are mutable | Disable `force_delete` and use immutable tags in production |
| Node subnets | Public subnets only | Use private subnets with NAT gateways for worker nodes |
| Tests | Minimal automated tests | Add unit, integration and end-to-end tests to the pipeline |

---

## 17. Troubleshooting

| Symptom | Likely cause | Fix |
|---------|--------------|-----|
| `failed to connect to the docker API ... dockerDesktopLinuxEngine` | Docker Desktop is not running | Start Docker Desktop and wait for "Engine running" |
| `timeout awaiting response headers` while pulling images | Slow or unstable network | Run `docker compose up --build -d` again, pull images one by one, or switch network or DNS |
| `No such container: boutique-postgres` | Containers are not started | Run `docker compose up -d`, then `docker compose ps` |
| Blank page at `localhost:3000` | Old or incomplete `frontend/build` | Run `npm run build` in `frontend`, then `docker compose restart frontend` |
| Old product images keep showing | Nginx caches images for one year and the browser keeps them | Hard refresh (`Ctrl + Shift + R`) or use an incognito window |
| `Cannot find module './utils'` during `npm run build` | Incomplete `node_modules` | Delete `node_modules` in the project root and `frontend`, then `npm install --legacy-peer-deps` |
| `npm audit fix --force` breaks the build | Forced major upgrades | Do not run it; restore with a clean install |
| Products page empty after Kubernetes deploy | Databases were not restored | Run the restore job (Step 8) and restart the deployments |
| VS Code shows an error on `grafana/provisioning/datasources/*.yml` | VS Code validates files named `prometheus.yml` as Prometheus config | Rename the file (for example `datasource.yml`); Grafana loads every file in the folder |
| Paths with spaces or emoji break Node tools | Windows path handling in some packages | Keep the project in a simple path such as `C:\qwerty` |

---

## 18. Roadmap

- [ ] Real authentication with JWT, refresh tokens and password reset
- [ ] Online payments (Razorpay or Stripe) and order e-mails
- [ ] Admin dashboard for products, stock and orders
- [ ] Product reviews and ratings, wishlist
- [ ] Working size and colour variants
- [ ] Ingress with HTTPS and a custom domain
- [ ] Amazon RDS instead of an in-cluster database
- [ ] Horizontal Pod Autoscaling and resource limits
- [ ] Automatic Argo CD sync with progressive delivery
- [ ] Alert rules and a ready-made Grafana dashboard for the services
- [ ] Automated tests and security scanning (Trivy, `npm audit`) in the pipeline
- [ ] CI trigger on push to `main` in addition to the manual run

---

## 19. Author

Built by **<your name>** — [GitHub](https://github.com/<your-username>)

If this project helped you, consider giving the repository a star.
