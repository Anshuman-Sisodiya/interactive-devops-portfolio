# 🌐 Anshuman Sisodiya: Interactive DevOps Portfolio

This repository contains a cutting-edge, production-ready DevOps ecosystem. It is not just a personal website; it's a living demonstration of **Infrastructure as Code (IaC)**, **Containerization**, **CI/CD**, and **High-Performance Observability**—all wrapped in a premium, holographic interactive interface.

---

## 🏗️ The Architectural Ecosystem

This project is built to showcase a complete DevOps lifecycle. Here is how the high-level components interact:

1.  **IaC Layer**: AWS Infrastructure is provisioned globally via **Terraform**.
2.  **Runtime Layer**: The application runs as a **Docker** container on an Ubuntu EC2 instance.
3.  **Entry Layer**: An **Nginx** reverse proxy handles SSL termination and traffic routing.
4.  **Security**: Hardened Security Groups and automated **Certbot (Let's Encrypt)** SSL certificates.
5.  **Observability**: A full **Prometheus/Grafana** stack monitoring the hardware and container health in real-time.
6.  **CI/CD**: Fully automated builds and deployments via **GitHub Actions**.

---

## 📁 Detailed File Breakdown: What does what?

Below is a granular explanation of every file in this repository, helping you understand the "mechanics" of the system.

### 📍 Root Directory: Infrastructure & Core

| File                 | Purpose                                                                                                                                                                                                                                                                                           |
| :------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`main.tf`**        | **The Infrastructure Engine.** This holds the entire AWS blueprint. It creates the EC2 Instance (t2.micro), Security Groups (Ports 22, 80, 443, 3000, 3001), and runs a "User Data" script to auto-install Docker, Nginx, and the Monitoring stack on boot. It uses variables for sensitive data. |
| **`variables.tf`**   | **Parameter Definitions.** Defines the variables used in `main.tf` for region, DuckDNS tokens, and SSH keys, ensuring secrets stay out of version control.                                                                                                                                        |
| **`Dockerfile`**     | **Container Blueprint.** Defines how the Node.js app is packaged. It uses a lightweight Node base, installs dependencies, and exposes Port 3000.                                                                                                                                                  |
| **`server.js`**      | **Backend Logic.** An Express.js server that serves the frontend files and provides a custom API (`/api/system-stats`) to fetch real-time metrics (CPU/RAM) from Prometheus.                                                                                                                      |
| **`prometheus.yml`** | **Observability Config.** Tells the Prometheus agent which targets to "scrape" for data (like the EC2 Node Exporter and the container itself).                                                                                                                                                    |
| **`package.json`**   | **Node Metadata.** Lists all JavaScript dependencies (Express, Axios, etc.) and start scripts.                                                                                                                                                                                                    |

### 📁 `public/`: The Interactive Frontend

| File                            | Purpose                                                                                                                                                                                                                          |
| :------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`index.html`**                | **The Skeleton.** The main structure of the site, including the custom Terminal UI, the Infrastructure Status board, and the the various "holographic" sections.                                                                 |
| **`style.css`**                 | **The Aesthetic.** Contains the "Glassmorphism" designs, neon glow effects, and the "Dev vs. Prod" theme toggle logic.                                                                                                           |
| **`script.js`**                 | **The Intelligence.** This is the "brain" of the UI. It runs the **Three.js** Global Network, the custom **GLSL Shaders** for the holographic orbital rings, and the Terminal command logic (e.g., `set-env`, `scan`, `deploy`). |
| **`Anshuman_sisodiya-CV_.pdf`** | **The Resume.** The latest professional CV available for instant download from the site header.                                                                                                                                  |

### 📁 `.github/workflows/`: Automation

| File             | Purpose                                                                                                                                                                                                                 |
| :--------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`deploy.yml`** | **The CI/CD Pipeline.** Every time you push code, this script automatically: 1. Builds a new Docker image, 2. Pushes it to DockerHub, 3. Connects to AWS via SSH, 4. Pulls the latest image and restarts the container. |

### 📑 Documentation & State

| File                               | Purpose                                                                                                                                      |
| :--------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- |
| **`README.md`**                    | You are here! The comprehensive manual for the entire project.                                                                               |
| **`.gitignore` / `.dockerignore`** | **Exclusion rules.** Ensures that sensitive files (node_modules, state files, keys) aren't pushed to GitHub or included in the Docker image. |

---

## 🛠️ Key Professional Commands

This portfolio features a functional **Terminal** that recruiters can use to audit your work:

- `help`: List available system commands.
- `scan`: Trigger a simulated security audit of the infrastructure.
- `deploy`: Launch a visual CI/CD rocket sequence.
- `set-env [dev/prod]`: Switch the site between "Architectural" (Dev) and "Holographic" (Prod) modes.

---

## 📈 Monitoring Dashboard

The site features integrated observability. You can access the real-time health metrics of this very server:

- **Metrics Source**: Prometheus (Port 9090)
- **Visualization**: Grafana (Port 3001)
- **Status Endpoint**: `/api/system-stats`

---

**Developed with 🛠️ by Anshuman Singh Sisodiya**
_AWS Certified Solutions Architect | RedHat Certified System Administrator_
