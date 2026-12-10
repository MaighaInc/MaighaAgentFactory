# Project overview

## Product

**Maigha AI Agent Factory** is an internal platform that accepts a software requirement in plain English and coordinates specialized agents to design, build, test, containerize, and verify an application.

Deployment stays behind a human approval gate. The full development history is recorded.

## First demonstration

Build a Hello World web application that displays:

> Hello Maigha AI Factory

## Intended outcome

The same platform should later build Maigha applications and support multiple repositories and simultaneous projects.

## Initial agent team

| Agent | Responsibility |
|---|---|
| Architect | Requirements, architecture, API contracts, acceptance criteria |
| Developer | Source code, project structure, defect fixes, feature-branch commits |
| QA Engineer | Test plans, automated tests, defect reports, fix verification |
| DevOps Engineer | Dockerfile, image build, container run, health checks, deployment approval request |

Agents run sequentially at first. The architecture should allow parallel execution later.

## Technology preferences

| Area | Choice |
|---|---|
| Operating system | Windows 11 |
| Language | TypeScript, strict mode |
| Backend | Node.js |
| Frontend | React + Vite |
| Agent orchestration | LangGraph.js |
| Database | SQLite initially |
| Styling | Tailwind CSS |
| API | REST |
| Source control | Git + GitHub |
| Containers | Docker Desktop + WSL2 |
| Deployment shape | Docker Compose |
| Validation | Automated tests |
| Logging | Structured application logs |

The initial shape is a modular monolith. Kubernetes, distributed microservices, Redis, and Kafka stay out of the MVP.

LLM access stays provider-independent. Cursor is a development tool, not a runtime dependency.

## Planned local ports

Reserved for later use, and not claimed in the shared port map yet:

| Service | Port |
|---|---|
| API | 3800 |
| Dashboard | 3801 |

These ports were free during the environment inspection on 2026-12-10.
