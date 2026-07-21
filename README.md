# Agent Foundation Studio

Build dependable agent-oriented applications faster with reusable prompts, controlled tools, modular workflows, and visible execution traces.

## Live demo

[Watch the recorded product demonstration](docs/demo.webm)

This recording shows the real product running and demonstrates its main screens and actions.

## Screenshots

![Agent Foundation Studio overview](docs/screenshot.png)

## Main features

- Create and reuse structured prompt templates with clear variables.
- Register tools and control which capabilities are available.
- Combine prompt, tool, and decision steps into modular workflows.
- Create new workflow foundations from the browser.
- Run realistic tasks through the Java service without needing paid model keys.
- Review the output, duration, and step-by-step execution trace.
- Search prompt templates and explore reusable foundation modules.
- Handle loading, error, empty, success, and validation states clearly.

## Technology used

- React 19 and TypeScript for the browser application.
- React Router for separate product pages.
- TanStack Query for Java API information and updates.
- Zustand for small shared browser state.
- Java 21 and Spring Boot 4.1 for the backend.
- Maven for Java builds and dependency management.
- Vitest and JUnit for automated checks.
- Vite for local development and production builds.

## Installation instructions

You need Node.js 20 or newer, Java 21 or newer, and Maven 3.9 or newer.

Install the frontend packages:

```bash
npm ci
```

Run all automated checks and production builds:

```bash
npm run lint
npm test
npm run build
npm run backend:test
npm run backend:build
```

Start the React application and Java backend together:

```bash
npm run fullstack
```

Open [http://localhost:5173](http://localhost:5173) for the product. The Java API runs at [http://localhost:8080](http://localhost:8080), and its health check is available at [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health).

## Commercial licensing/contact

No commercial license is granted automatically. For commercial licensing, integration work, consulting, or partnership enquiries, contact [Amitesh2022 through GitHub](https://github.com/Amitesh2022).

## Business problem and users

Teams building agent-oriented products often repeat the same work for prompts, tools, workflows, testing, and frontend states. Agent Foundation Studio provides one understandable starting point. It is useful for product engineers, application teams, solution architects, consultants, and organisations exploring controlled agent workflows.

## Key workflows

- Review the health of prompts, tools, workflows, and recent runs.
- Search and inspect reusable prompt templates.
- Enable or disable a registered tool.
- Review modular workflow steps and their success rate.
- Create a new workflow foundation with validation.
- Choose a workflow and provide a realistic task.
- Run the task through the Java API.
- Inspect the final result and every recorded execution step.

## React highlights

The product uses React for separate pages, reusable panels, forms, filters, modal workflows, and live API updates. TanStack Query keeps Java service information current, while small shared browser state remains isolated. Route-based composition, clear loading and error states, responsive layouts, and automated checks make the foundation easy to extend.

## Java backend highlights

The Java backend uses Spring Boot. It provides real endpoints for prompts, tools, workflows, and execution history. Users can list and search workflows, create a validated workflow, enable or disable tools, and execute a workflow with a returned trace. The service includes request validation, useful errors, a health check, realistic seed information, and automated controller tests.

## Architecture and state flow

The React application calls the Java API on port 8080. TanStack Query loads the shared foundation and refreshes information after changes. The Java controller validates each request, the service applies the workflow rules, and the API returns the saved workflow or completed run. The browser then updates the visible list and trace.

## Accessibility and responsive behaviour

Navigation, links, buttons, forms, switches, and dialogs can be used with a keyboard. Inputs have labels, focus is visible, and status is shown with words instead of colour alone. The layout changes from a full workspace to a compact navigation and single-column content on tablets and phones.

## Project structure

- `src/` — React pages, components, shared state, and responsive styling.
- `backend/` — Spring Boot API, domain models, business rules, validation, and tests.
- `scripts/run-full-stack.mjs` — starts the frontend and backend together.
- `docs/demo.webm` — recorded product demonstration.
- `docs/screenshot.png` — verified product screenshot.

## Practical roadmap

A production version could add database storage, user roles, encrypted secrets, versioned prompt approval, real tool adapters, queue-based execution, OpenTelemetry traces, model-provider adapters, policy packs, and deployment examples.
