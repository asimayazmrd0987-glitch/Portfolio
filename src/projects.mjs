// Order determines the three home page features and terminal numbering.
export const git = "https://github.com/asimayazmrd0987-glitch";
export const repo = git + "/DevOps-Projects";
export const project = repo + "/tree/main/";
export const file = repo + "/blob/main/";
export const projects = [
  {
    id: "linux",
    name: "Web Linux",
    kind: "Ubuntu desktop simulation",
    cats: ["Systems", "Web"],
    tech: "React · TypeScript · Vite",
    intro:
      "An interactive desktop with a terminal, a simulated file system and more than 30 built-in apps, all inside a browser.",
    flow: ["User input", "Window manager", "Focus state", "Desktop"],
    problem:
      "Keyboard shortcuts and clicks on the dock should agree on which window is active, even after minimizing and restoring it.",
    decision:
      "I used one window manager to track stacking order, visibility and focus. The dock and keyboard shortcuts read from the same state.",
    result:
      "The desktop can model a boot sequence and let visitors explore Linux-style interactions without installing a virtual machine. Commands stay inside the simulation.",
    verify:
      "Open two apps, minimize one and reopen it from the dock. Compare the focused window with the active indicator.",
    links: [
      ["Live demo", "https://web-linux-delta.vercel.app/"],
      ["Source code", git + "/Web_Linux"],
    ],
  },
  {
    id: "math",
    name: "MathVerse",
    kind: "Interactive STEM playground",
    cats: ["Web"],
    tech: "JavaScript · Canvas · Numerical methods",
    intro:
      "An English and Urdu learning workspace with interactive math, physics and computing labs.",
    flow: ["Parameters", "Calculation", "Plot", "Worked example"],
    problem:
      "I wanted to see what an integral accumulates as a point travels along a curve, especially when the curve bends through three dimensions.",
    decision:
      "I paired interactive plots with worked examples and quizzes. A single-file classroom edition makes the lessons usable with limited internet access.",
    result:
      "In the line integral lab, moving the point changes both its position and the accumulated value. The same approach connects graphical and numerical views in other lessons.",
    verify:
      "Choose a line integral, move the point a short distance and compare the change in the total with the same movement later on the path.",
    links: [
      ["Live demo", "https://mathverse-linux3.vercel.app/"],
      ["Source code", git + "/MathVerse"],
    ],
  },
  {
    id: "phishguard",
    name: "PhishGuard",
    kind: "Phishing risk analyzer",
    cats: ["Security", "Web"],
    tech: "Python · Pyodide · Graphs",
    intro:
      "A tool that helps people check suspicious links, messages and emails. Each report explains which details raised the risk score.",
    flow: ["Message", "Local checks", "Risk score", "Report"],
    problem:
      "A message can look convincing even when the sender and destination disagree. I wanted people to see the warning signs behind a score and decide what to verify.",
    decision:
      "I run the Python checks locally in a browser worker using Pyodide. The scanner reads the submitted text without opening its links. A max-heap ranks batch results, and the DSA Lab turns the findings into a graph.",
    result:
      "The report shows how much each finding contributes to the score. In the lab, visitors can step through breadth-first and depth-first traversal to see how a queue and a stack change the order of visits. A score is a prompt to investigate, not a verdict.",
    verify:
      "Compare the built-in Bank alert and Campus update examples. Open each report and find the rules that account for the difference. In DSA Lab, switch between BFS and DFS and follow the highlighted nodes.",
    links: [
      ["Source code", git + "/PhishGuard"],
      ["Vercel demo", "https://phishguard-linux3.vercel.app/"],
    ],
  },
  {
    id: "graph",
    name: "Attack Path Visualizer",
    kind: "Defensive security visualization",
    cats: ["Security", "Web"],
    tech: "React · Vite · Graphs",
    intro:
      "A visual review tool for defenders working through a set of reported security findings.",
    flow: ["JSON report", "Graph", "Review", "Remediation"],
    problem:
      "A long list of findings hides dependencies. Fixing one issue can change which other issues need attention.",
    decision:
      "I separated the visualization from the reporting tool using a JSON input format. A layered graph shows relationships between the supplied findings.",
    result:
      "A reviewer can mark a finding resolved and see the effect on the graph. Scores guide human review and do not establish actual risk.",
    verify:
      "Use sample or anonymized data. Pick a shared dependency and compare the connected items before and after marking it resolved.",
    links: [
      ["Live demo", "https://attack-path-visualizer.vercel.app/"],
      ["Source code", git + "/Attack-Path-Visualizer"],
    ],
  },
  {
    id: "synapse",
    name: "Synapse",
    kind: "Multi-service delivery",
    cats: ["DevOps", "Cloud", "Web"],
    tech: "Docker Compose · Jenkins · PostgreSQL",
    intro:
      "A frontend, backend and database with a shared Compose configuration and a Jenkins pipeline.",
    flow: ["Frontend", "Backend", "PostgreSQL"],
    problem:
      "Starting a multi-service app by hand makes it easy to miss a dependency or use the wrong environment setting.",
    decision:
      "I kept the frontend and backend in separate directories and described how they run together in Compose. The Jenkinsfile keeps the pipeline definition beside the code.",
    result:
      "The repository includes the service configuration and screenshots of the local setup. A reviewer can trace the build steps without access to my Jenkins instance.",
    verify:
      "Read the Jenkinsfile alongside the Compose services. From the Synapse directory, list the services and check their status after starting a local test instance.",
    code: "docker compose config --services\ndocker compose ps",
    links: [
      ["Source code", project + "Synapse"],
      ["Jenkinsfile", file + "Synapse/Jenkinsfile"],
      ["Compose file", file + "Synapse/docker-compose.yaml"],
    ],
  },
  {
    id: "lab",
    name: "Kuwait Diagnostic Laboratory",
    kind: "Client website",
    cats: ["Web", "Security"],
    tech: "HTML · JavaScript · Vercel",
    intro:
      "A mobile appointment request flow for a diagnostic laboratory, with a review step before the WhatsApp handoff.",
    flow: ["Form", "Validation", "Review", "WhatsApp"],
    problem:
      "Visitors needed to check their appointment details before switching from the website to a messaging app.",
    decision:
      "I split the form into short steps and added validation before opening the message. I also investigated a deployment issue by comparing the browser console with the response headers.",
    result:
      "I moved the relevant content security policy into the Vercel configuration. Visitors can review a request before deciding to send it.",
    verify:
      "Explore the booking flow without entering personal medical information or submitting a request.",
    links: [
      [
        "Visit website",
        "https://kuwait-diagnostic-laboratory-websit.vercel.app/",
      ],
    ],
  },
  {
    id: "api",
    name: "API Sisyphus",
    kind: "In-browser API client",
    cats: ["Web", "Systems"],
    tech: "JavaScript · Fetch API · CSS",
    intro:
      "A browser client for editing HTTP requests and inspecting responses without installing a desktop tool.",
    flow: ["Request editor", "Fetch", "Response", "Inspector"],
    problem:
      "When debugging an integration, I often need to repeat one request with a small change and compare the result.",
    decision:
      "I wrapped the browser Fetch API in a small editor for methods, headers and request bodies. Response details are displayed together.",
    result:
      "The client supports quick comparisons within browser cross-origin rules. A blocked request and a server error need different troubleshooting steps.",
    verify:
      "Try a public test endpoint that allows browser requests. Compare its response headers and body. Keep credentials and private data out of the demo.",
    links: [
      ["Live demo", "https://api-sisyphus.vercel.app/"],
      ["Source code", git + "/API-Sisyphus"],
    ],
  },
  {
    id: "quotevault",
    name: "QuoteVault",
    kind: "Containerized web application",
    cats: ["DevOps", "Cloud"],
    tech: "Flask · PostgreSQL · Docker Compose · Nginx",
    intro:
      "A quote board with a persistent database. I used it to learn how to tell a running service from one that can handle requests.",
    flow: ["Browser", "Nginx", "Flask", "PostgreSQL", "Volume"],
    problem:
      "The Python process can respond while its database is unavailable. A single check would hide that difference from the person operating the service.",
    decision:
      "I put Nginx in front of Flask and separated PostgreSQL into its own container. Compose waits for the database health check before starting the app. A named volume holds the records between container replacements.",
    result:
      "The /health route checks the process. The /ready route runs SELECT 1 and returns HTTP 503 if the database is unavailable. The application runs as a non-root user in a Python slim image.",
    verify:
      "In a local test copy, start the stack, add a quote and recreate the app container. Check that the quote survives. Compare /health and /ready while the database is stopped, then restart it.",
    code: "docker compose up -d --build\ndocker compose ps\ndocker compose logs --tail 20 app",
    links: [
      ["Source code", project + "QuoteVault"],
      ["Compose file", file + "QuoteVault/docker-compose.yml"],
      ["Health checks", file + "QuoteVault/app/app.py"],
      ["CI runs", repo + "/actions"],
      ["Build notes", "/notes/flask-docker/"],
    ],
  },
  {
    id: "cafe",
    name: "K8s Cafe",
    kind: "Kubernetes deployment",
    cats: ["DevOps", "Cloud"],
    tech: "Kubernetes · Nginx · Redis · YAML",
    intro:
      "A café menu served by two Kubernetes deployments. Follow a request through the cluster and inspect the settings that control traffic and scaling.",
    flow: ["NodePort", "Frontend", "ClusterIP", "Menu API"],
    problem:
      "Pods can be replaced at any moment. Hard-coding a backend pod address would make the menu depend on the lifetime of a single instance.",
    decision:
      "I used Services to give the frontend and backend stable names. ConfigMaps carry the menu and proxy configuration. The stack also defines a Redis workload with a persistent volume claim.",
    result:
      "The manifest requests two replicas for each web tier and configures readiness and liveness probes. The frontend autoscaler targets 50% CPU with a range of two to five replicas. Actual scaling depends on cluster metrics.",
    verify:
      "In a test cluster with the manifest applied, inspect the Services and endpoints. Compare the desired and ready counts. If CPU is unknown, check the metrics server before changing the autoscaler.",
    code: "kubectl get deploy,svc,hpa -n k8s-cafe\nkubectl get endpointslices -n k8s-cafe\nkubectl top pods -n k8s-cafe",
    links: [
      ["Manifest", file + "K8s-cafe/k8s-cafe.yaml"],
      ["Source code", project + "K8s-cafe"],
      ["Lab notes", "/notes/kubernetes/"],
    ],
  },
  {
    id: "shell",
    name: "MyShell",
    kind: "Containerized command shell",
    cats: ["Systems", "DevOps"],
    tech: "C++17 · Docker · Alpine",
    intro:
      "A cross-platform C++ shell with command history, a file logger and per-session statistics.",
    flow: ["Input", "Parser", "Command", "Session log"],
    problem:
      "Every new command needs argument handling, execution and reporting. A single branching loop makes those responsibilities hard to change independently.",
    decision:
      "I used the Command pattern. Each operation has its own class and the interpreter dispatches through a common interface. I packaged the shell using a multi-stage Docker build to separate the compiler from the runtime.",
    result:
      "History records the input sequence. Session statistics track outcomes, while a file logger preserves a record after the session ends.",
    verify:
      "Compile the linked source with a C++17 compiler in an empty working directory. In the running shell, try these read-only commands and compare the history with the session totals.",
    code: "pwd\necho Hello, Linux\nhistory\nstats",
    links: [
      [
        "C++ source",
        git + "/Projects_in_CPP/blob/main/C%2B%2B%20Projects/Shell_final.cpp",
      ],
      [
        "Project report & slides",
        git + "/Projects_in_CPP/tree/main/C%2B%2B%20Projects",
      ],
      ["Design notes", "/notes/command-pattern/"],
    ],
  },
];
