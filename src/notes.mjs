// Each article includes a check the reader can run and the outcome to look for.
export const videos = [
  [
    "yf1MzV-Zhvg",
    "Run AI locally with Ollama and Gemma 3",
    "Set up a local model on Windows and use it offline after the download.",
  ],
  [
    "iYct5-G6c0U",
    "Building a voice assistant for Windows",
    "A walkthrough of voice commands, system monitoring and hand gestures.",
  ],
];
export const notes = [
  {
    id: "flask-docker",
    tag: "Docker",
    title: "How I containerized a Flask app",
    project: "quotevault",
    intro:
      "Starting an app and having it ready to store a quote are two separate events. Here is how I check both.",
    sections: [
      [
        "Start with the dependency",
        "QuoteVault stores its records in PostgreSQL. Inside the app container, localhost points back to that container. I use the Compose service name db to reach PostgreSQL over the project network.",
      ],
      [
        "Give each check one job",
        "The Flask /health handler only has to return a response. The /ready handler opens a database connection and executes SELECT 1. A database problem can leave the first check green and make the second return 503.",
      ],
      [
        "Run a local check",
        "From the QuoteVault directory, start the services. This command runs inside the app container and checks the two endpoints directly.",
        "docker compose up -d --build\ndocker compose exec app python -c \"import urllib.request as u; print([u.urlopen('http://localhost:5000/'+p).status for p in ('health','ready')])\"",
      ],
      [
        "Interpret the result",
        "With both services ready, expect [200, 200]. A 503 on /ready is a reason to inspect the database logs and connection settings. Restarting the web process alone may leave the same problem.",
      ],
    ],
  },
  {
    id: "pipeline",
    tag: "GitHub Actions",
    title: "Debugging a missing requirements file in CI",
    project: "quotevault",
    intro:
      "When pip cannot find a file in a monorepo, I check where the runner is standing before I change any dependencies.",
    sections: [
      [
        "Draw the path",
        "My repository has several apps. The dependency file lives at QuoteVault/app/requirements.txt. A command executed at the repository root starts two directories above the file.",
      ],
      [
        "Inspect the runner",
        "I use these lines in a temporary diagnostic step. They show the working directory and the tracked dependency files without dumping environment variables.",
        "pwd\ngit ls-files '*requirements.txt'",
      ],
      [
        "Choose one base directory",
        "For a job that starts in QuoteVault, the installation command should use app/requirements.txt. This is a suggested step for that project. Other apps in a matrix can have different layouts.",
        "working-directory: QuoteVault\nrun: python -m pip install -r app/requirements.txt",
      ],
      [
        "Check the next stage",
        "After installation, run pytest from the same base and check the Docker build context separately. A successful local install only confirms one step. The status panel links to the latest public run.",
      ],
    ],
  },
  {
    id: "kubernetes",
    tag: "Kubernetes",
    title: "Following a request through K8s Cafe",
    project: "cafe",
    intro:
      "A café menu is small enough to trace from a browser all the way to the pods that supply it.",
    sections: [
      [
        "Find the entry point",
        "The frontend Service uses NodePort 30080. A reachable cluster node forwards traffic to a ready frontend pod. Its Nginx configuration proxies menu requests to the internal backend Service.",
      ],
      [
        "Inspect the route",
        "With the lab deployed, compare Service selectors with pod labels and look for ready endpoints.",
        "kubectl get svc -n k8s-cafe\nkubectl get pods --show-labels -n k8s-cafe\nkubectl get endpointslices -n k8s-cafe",
      ],
      [
        "Read the evidence",
        "If a Service exists but endpoints are missing, check whether the selector matches a pod and whether that pod passes its readiness probe. A running pod can still be excluded from traffic.",
      ],
      [
        "Check the scaling signal",
        "The frontend has a target of 50% CPU. If kubectl get hpa shows unknown values, inspect kubectl top pods and the metrics server. A configured target alone tells you nothing about the load.",
      ],
    ],
  },
  {
    id: "fedora",
    tag: "Linux",
    title: "Why I use Fedora for daily development",
    project: "shell",
    intro:
      "Fedora is my everyday system. I keep Ubuntu virtual machines for experiments I want to repeat from a clean starting point.",
    sections: [
      [
        "Start with a baseline",
        "Before changing a service, I check the OS release, current failures and listening ports. This gives me a small record I can compare after a change.",
        "cat /etc/os-release\nsystemctl --failed\nss -ltn",
      ],
      [
        "Separate the variables",
        "For a new setup I like to reproduce the smallest useful version in a VM. If an app works there but fails on my host, I compare the service configuration, installed versions and port bindings one at a time.",
      ],
      [
        "Write the next runbook",
        "I keep the exact commands that worked together with one verification step. For a web service, a listening socket and a successful HTTP response answer different questions.",
      ],
    ],
  },
  {
    id: "command-pattern",
    tag: "C++",
    title: "How I organized commands in MyShell",
    project: "shell",
    intro:
      "A command interpreter becomes easier to extend when the parser and the operations have separate responsibilities.",
    sections: [
      [
        "Follow one input",
        "For echo Hello, the parser separates the verb from the argument. The dispatcher finds the echo operation. That operation knows how to print its arguments and report the result.",
      ],
      [
        "Use a common interface",
        "MyShell has classes for commands such as pwd, history and stats. This pseudocode shows the division of work.",
        "name, args = parse(input)\ncommand = lookup(name)\nif command exists: command.execute(args)\nelse: report unknown command",
      ],
      [
        "Test more than output",
        "Run pwd, echo Hello and history in that order. Check that the history preserves order. Then look at stats. The text a command prints and the record it leaves in the session are two separate things to verify.",
      ],
    ],
  },
  {
    id: "ollama",
    tag: "Local AI",
    title: "Running a local model on Windows",
    video: 0,
    intro:
      "My first test with Ollama is a short conversation that I can repeat after disconnecting from the internet.",
    sections: [
      [
        "Prepare the model",
        "With Ollama installed, open PowerShell and list the available models. Download a small model while you still have an internet connection. The first download takes time and disk space.",
        "ollama list\nollama pull gemma3:1b\nollama run gemma3:1b",
      ],
      [
        "Repeat a simple prompt",
        "Ask for an explanation of a C++ stack using three numbers. Exit the session, disconnect from the internet and run the same local model again. The second conversation checks that the files are available locally.",
      ],
      [
        "Check the answer",
        "Try the stack example on paper. Push 4, 7 and 9 in that order. The first pop should return 9. I use small questions with known answers before relying on generated explanations.",
      ],
    ],
  },
  {
    id: "devsecops",
    tag: "Security",
    title: "My path from CS to DevSecOps",
    project: "quotevault",
    intro:
      "I am building on Linux, networking and programming by asking one more question about each project. What would I check before deploying it?",
    sections: [
      [
        "Check the execution user",
        "In QuoteVault the image creates an application user and switches to it. To verify the running process, I check the identity from inside the local app container.",
        "docker compose exec app id\ndocker compose ps",
      ],
      [
        "Review the boundary",
        "I check which services publish host ports and whether example credentials remain in the configuration. Demo passwords belong in a local lab. A real deployment needs separately managed credentials and a review of what error responses reveal.",
      ],
      [
        "What I am studying next",
        "I am learning AWS IAM, EC2 and S3. My next exercise is to write down the minimum access an application needs, test it in a lab and document how to revoke it.",
      ],
    ],
  },
];
