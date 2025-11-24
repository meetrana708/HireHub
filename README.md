# HireHub – A Modern Microservices‑Based Applicant Tracking System

HireHub is a prototype **applicant tracking system (ATS)** inspired by popular recruitment
platforms such as Naukri.com and Indeed.  The goal of this project is to
demonstrate how a modern cloud‑native application can be built using a
**microservices architecture**, packaged with Docker, automated through a
continuous integration/continuous deployment (CI/CD) pipeline, and deployed
to a Kubernetes cluster running on **AWS Elastic Kubernetes Service (EKS)**.

## Why microservices?

A microservices architecture breaks an application into a suite of small,
independent services that communicate through lightweight APIs.  Unlike
monolithic applications, where all business logic and data access live in a
single deployable unit, microservices offer a number of important benefits:

* **Independent deployment and flexibility** – applications built with
  microservices consist of small, independently deployable services that
  communicate via APIs.  Breaking a complex system into smaller services
  provides improved scalability, flexibility and easier maintenance【178246972378519†L340-L352】.
* **Faster development cycles** – each microservice can be built and
  deployed independently, allowing teams to introduce new features or bug
  fixes without redeploying the entire application【178246972378519†L372-L381】.  Teams can also
  choose the best language or framework for each service, without
  compatibility concerns.
* **Cost‑efficiency and fault isolation** – microservices optimize resource
  allocation because you only scale the services that need extra capacity.
  A fault or failure in one service doesn’t propagate across the entire
  system【178246972378519†L435-L449】; this isolation improves resilience and reduces
  operational risk.
* **Team autonomy** – microservices are organized around business
  capabilities; small cross‑functional teams can own a service end to end,
  from development through deployment.  This improves productivity and
  ownership【882976512521746†L142-L153】.

These advantages come with some trade‑offs, such as additional complexity
around service discovery, testing and deployment.  The sample project
demonstrates practices that help manage this complexity, including
containerization and automation.

## Architecture overview

The system is composed of four primary services plus a MongoDB database:

| Service                 | Description | Implementation |
|-------------------------|-------------|---------------|
| **Job Service**        | Manages job postings (CRUD operations) | Node.js/Express with Mongoose |
| **Application Service** | Records candidate applications and associates them with jobs | Node.js/Express with Mongoose |
| **User Service**       | Stores basic user profiles for job seekers and recruiters | Node.js/Express with Mongoose |
| **Frontend**           | Single‑page application that presents job listings, job details and application forms | React with React Router and Axios |

Each service exposes a REST API and stores its own data in MongoDB.  In
production, each service would ideally have its own database schema to
ensure loose coupling (the **database per service pattern**【882976512521746†L99-L104】).  All
services are packaged as separate Docker images and deployed to Kubernetes.

The diagram below summarises the high‑level architecture:

```
                        +-------------+
                        |  Frontend   |
                        +------+------+
                               |
           +-------------------+-------------------+
           |                   |                   |
   +-------v-------+   +-------v-------+   +-------v-------+
   |  Job Service  |   | Application   |   |  User Service |
   |  (port 3001)  |   |  Service      |   |  (port 3003)  |
   +-------+-------+   |  (port 3002)  |   +-------+-------+
           |           +-------+-------+           |
           |                   |                   |
           +-------------------+-------------------+
                               |
                         +-----v-----+
                         |  MongoDB  |
                         +-----------+
```

## Project structure

```
HireHub/
├── application-service/      # Source code for the Application microservice
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── job-service/             # Source code for the Job microservice
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── user-service/            # Source code for the User microservice
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── frontend/                # React application
│   ├── public/index.html
│   ├── src/
│   │   ├── components/
│   │   ├── App.js
│   │   ├── index.js
│   │   └── App.css
│   ├── webpack.config.js
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml        # Compose file for local development
├── k8s/                      # Kubernetes manifests
│   ├── mongo-deployment.yaml
│   ├── mongo-service.yaml
│   ├── job-service-deployment.yaml
│   ├── job-service-service.yaml
│   ├── application-service-deployment.yaml
│   ├── application-service-service.yaml
│   ├── user-service-deployment.yaml
│   ├── user-service-service.yaml
│   ├── frontend-deployment.yaml
│   └── frontend-service.yaml
├── .github/workflows/ci-cd.yaml    # GitHub Actions pipeline definition
└── README.md                # This guide
```

## Prerequisites

To run the project locally and deploy it to AWS you will need:

1. **Docker and Docker Compose** installed on your development machine.
2. **Node.js (v18+)** and **npm** if you wish to run services outside of containers.
3. An **AWS account** with permissions to create ECR repositories, EKS clusters and IAM roles.
4. The **AWS CLI** and **kubectl** command‑line tools configured locally.
5. A **GitHub repository** where you can push the code and configure GitHub
   Actions secrets for CI/CD.

## Running locally with Docker Compose

The easiest way to experiment with the system is through `docker-compose`.
This will build the Docker images for each microservice, start a MongoDB
container and launch the React frontend.

```bash
cd HireHub
docker-compose up --build
```

Once all containers are running you can access:

* **Frontend** at `http://localhost:3000` – lists jobs and provides an
  application form.
* **Job Service** API at `http://localhost:3001/jobs`.
* **Application Service** API at `http://localhost:3002/applications`.
* **User Service** API at `http://localhost:3003/users`.

If you modify any service code you can rebuild the affected image by
running `docker-compose build service-name`.

## Building and tagging images manually

While the CI/CD pipeline will build and push images automatically, you can
manually build Docker images for testing:

```bash
docker build -t job-service:local ./job-service
docker build -t application-service:local ./application-service
docker build -t user-service:local ./user-service
docker build -t frontend:local ./frontend
```

These images can be run with `docker run` (remember to set the
appropriate environment variables) or orchestrated via `docker-compose`.

## Provisioning an EKS cluster

Follow these high‑level steps to create a Kubernetes cluster on AWS (you
may adapt them based on your organisation’s policies):

1. **Install the EKS CLI tools**: you can use the AWS CLI or `eksctl` to
   create the cluster.  For example, to create a simple cluster with
   two worker nodes in the `us‑east‑1` region:

   ```bash
   eksctl create cluster \ 
     --name hirehub-cluster \ 
     --region us-east-1 \ 
     --nodes 2 \ 
     --node-type t3.medium
   ```

   This command provisions an EKS control plane and an AutoScaling group
   with two EC2 worker nodes.  Ensure your AWS CLI is configured with
   sufficient permissions.

2. **Create Amazon ECR repositories** for each service.  For example:

   ```bash
   aws ecr create-repository --repository-name job-service
   aws ecr create-repository --repository-name application-service
   aws ecr create-repository --repository-name user-service
   aws ecr create-repository --repository-name frontend
   ```

   Note the registry URI output by these commands (e.g.
   `123456789012.dkr.ecr.us-east-1.amazonaws.com`).  This value will be
   referenced in the CI/CD pipeline.

3. **Obtain credentials for kubectl**.  After your cluster is created,
   update your kubeconfig so `kubectl` can communicate with the EKS API:

   ```bash
   aws eks update-kubeconfig --region us-east-1 --name hirehub-cluster
   ```

   You should now be able to run `kubectl get nodes` and see your worker
   nodes.

4. **(Optional) Configure IAM roles** for your GitHub Actions runner.  You
   can use AWS OIDC authentication or store a kubeconfig in a secret (see
   the CI/CD section below).

## Deploying manually with kubectl

After building your Docker images and pushing them to ECR, edit the
Kubernetes deployment manifests in the `k8s/` folder, replacing
`<JOB_SERVICE_IMAGE>`, `<APPLICATION_SERVICE_IMAGE>`, `<USER_SERVICE_IMAGE>` and
`<FRONTEND_IMAGE>` with your actual ECR image URIs (e.g.
`123456789012.dkr.ecr.us-east-1.amazonaws.com/job-service:latest`).

Apply the manifests:

```bash
kubectl apply -f k8s/mongo-deployment.yaml
kubectl apply -f k8s/mongo-service.yaml
kubectl apply -f k8s/job-service-deployment.yaml
kubectl apply -f k8s/job-service-service.yaml
kubectl apply -f k8s/application-service-deployment.yaml
kubectl apply -f k8s/application-service-service.yaml
kubectl apply -f k8s/user-service-deployment.yaml
kubectl apply -f k8s/user-service-service.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/frontend-service.yaml
```

After the pods start, run `kubectl get services` to obtain the public
LoadBalancer endpoint for the frontend.  You should be able to open
your browser to that endpoint and see the HireHub interface.

## CI/CD pipeline

The project contains a sample GitHub Actions workflow in
`.github/workflows/ci-cd.yaml` that automates building Docker images,
pushing them to Amazon ECR and deploying them to an EKS cluster.  The
pipeline performs the following steps:

1. **Checkout the repository**.
2. **Configure AWS credentials** using the `aws-actions/configure-aws-credentials` action.  You need to add your AWS keys and default region as GitHub secrets (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, and `AWS_REGION`).
3. **Authenticate with ECR** using `aws-actions/amazon-ecr-login@v1`.
4. **Build and push Docker images** for each service with the commit SHA as the tag.  The images are pushed to the repository specified by the `ECR_REGISTRY` secret.
5. **Install kubectl** and configure access to the EKS cluster.  The example uses a `KUBE_CONFIG_DATA` secret containing a base64‑encoded kubeconfig; you can instead configure OIDC if you prefer.
6. **Deploy to Kubernetes** by substituting the image placeholders in the deployment manifests with the freshly built image tags and applying them with `kubectl`.  Service definitions are applied as‑is.

To enable the pipeline:

1. Push this repository to GitHub.
2. In your repository’s *Settings → Secrets and variables → Actions*, add the following secrets:
   * `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` – credentials for a user with rights to push to ECR and deploy to EKS.
   * `AWS_REGION` – the region where ECR/EKS live (e.g. `us-east-1`).
   * `ECR_REGISTRY` – your ECR registry URI (e.g. `123456789012.dkr.ecr.us-east-1.amazonaws.com`).
   * `KUBE_CONFIG_DATA` – base64‑encoded contents of your kubeconfig file (run `base64 -w0 ~/.kube/config` to generate on Linux/Mac).  Alternatively, configure IAM roles and OIDC to authenticate the runner.

3. Commit and push your code to the `main` branch.  The workflow will run
   automatically.  When it completes successfully, new Docker images will be
   available in ECR and the Kubernetes cluster will be updated to run the
   new versions.

## Development notes

* **Environment variables:** The frontend uses the environment variables
  `REACT_APP_JOB_SERVICE_URL` and `REACT_APP_APPLICATION_SERVICE_URL` to
  locate the backend APIs.  When running in Kubernetes these variables
  are injected to point at the internal service names.  Locally you can
  override them by creating a `.env` file in the `frontend/` directory
  (e.g. `REACT_APP_JOB_SERVICE_URL=http://localhost:3001`).
* **Database per service:** Each microservice is configured to connect to
  its own MongoDB database.  MongoDB will automatically create a new
  database when a service first writes data to it.  In a production
  environment you would apply stricter access controls and use
  persistent storage.
* **Extending the prototype:** This sample intentionally focuses on core
  concepts.  To approximate a full‑fledged ATS like Naukri or Indeed you
  could add authentication (JWT, OAuth), search indexing, resume parsing
  capabilities, interview scheduling and analytics.  You might also
  introduce an API Gateway to simplify client access and implement
  cross‑cutting concerns (rate limiting, caching, etc.).

## Conclusion

HireHub demonstrates how a simple applicant tracking system can be
constructed as a collection of loosely coupled services.  By embracing
microservices you gain the flexibility to scale components independently,
deploy updates faster and choose the best tool for each job.  The
accompanying CI/CD pipeline and Kubernetes manifests illustrate how to
package, test and deploy such a system in a repeatable, automated fashion.

We hope this project serves as a useful starting point for your own
experiments with cloud‑native architectures and helps you showcase a
modern, scalable and cost‑efficient recruitment platform.