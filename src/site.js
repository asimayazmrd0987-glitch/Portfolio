"use strict";

// Everything critical is already in the HTML. Enhance navigation and project details
// only when a browser has the necessary controls.
(() => {
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const root = document.documentElement;
  const nav = $("#navigation");
  const toggle = $("#toggle");
  const navLinks = all("#navigation a");
  const home = Boolean($("#projects"));
  const sections = navLinks.map((a) => $(a.hash));
  const meta = JSON.parse(document.body.dataset.site);
  if (!home)
    navLinks.forEach((a) => {
      const parent = location.pathname.startsWith("/projects/")
        ? "#projects"
        : location.pathname.startsWith("/notes/")
          ? "#notes"
          : "";
      if (a.hash === parent) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  const supportsDialog =
    typeof HTMLDialogElement !== "undefined" &&
    "showModal" in HTMLDialogElement.prototype;
  const email = $("#email").textContent;
  const media = matchMedia("(max-width: 860px)");
  root.classList.add("enhanced");

  function showMenu(open) {
    nav.classList.toggle("visible", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation",
    );
    toggle.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
  }
  function fitNavigation() {
    toggle.hidden = !media.matches;
    showMenu(false);
  }
  fitNavigation();
  media.addEventListener("change", fitNavigation);
  toggle.addEventListener("click", () => {
    const opening = !nav.classList.contains("visible");
    showMenu(opening);
    if (opening) navLinks[0].focus({ preventScroll: true });
  });
  document.addEventListener("click", (e) => {
    if (!toggle.contains(e.target) && nav.classList.contains("visible"))
      showMenu(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!e.target.closest(".top") && nav.classList.contains("visible"))
      showMenu(false);
  });

  let scrollPending = false;
  function highlight() {
    scrollPending = false;
    if (!home) return;
    let active = 0;
    const line = Math.min(innerHeight * 0.33, 235);
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) active = i;
    });
    if (innerHeight + scrollY >= root.scrollHeight - 3)
      active = sections.length - 1;
    navLinks.forEach((a, i) => {
      if (i === active) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    });
  }
  function markScroll() {
    if (!scrollPending) requestAnimationFrame(highlight);
    scrollPending = true;
  }
  addEventListener("scroll", markScroll, { passive: true });
  addEventListener("resize", markScroll);
  addEventListener("load", highlight);

  const shell = $("#shell");
  shell.querySelector(".close").addEventListener("click", () => shell.close());
  shell.addEventListener("click", (e) => {
    if (e.target !== shell) return;
    const r = shell.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientX > r.right ||
      e.clientY < r.top ||
      e.clientY > r.bottom
    )
      shell.close();
  });
  if (home) {
    const cards = all(".project");
    const filters = $(".filters");
    const more = $("#all");
    const categories = all(".filters button");
    more.hidden = false;
    function filter(name) {
      const expanded = Boolean(name);
      $("#project-grid").classList.toggle("complete", name === "All");
      cards.forEach((card, i) => {
        card.hidden = expanded
          ? name !== "All" && !card.dataset.categories.split(" ").includes(name)
          : i >= 3;
      });
      more.textContent = expanded
        ? "Show less"
        : "View all (" + cards.length + ")";
      more.setAttribute("aria-expanded", String(expanded));
      $("#work-title b").textContent = expanded
        ? "Projects"
        : "Selected projects";
      filters.hidden = !expanded;
      categories.forEach((button) =>
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.cat === name),
        ),
      );
      markScroll();
    }
    more.addEventListener("click", () => filter(filters.hidden ? "All" : ""));
    categories.forEach((button) =>
      button.addEventListener("click", () => filter(button.dataset.cat)),
    );
    filter("");
    function legacy() {
      const card = cards.find((el) => "#" + el.id === location.hash);
      if (card) location.replace(card.querySelector("a").href);
    }
    addEventListener("hashchange", legacy);
    legacy();
  }
  all(".play").forEach((trigger) =>
    trigger.addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const frame = document.createElement("iframe");
      frame.title = trigger.getAttribute("aria-label");
      frame.allow = "autoplay; encrypted-media; picture-in-picture";
      frame.allowFullscreen = true;
      frame.src =
        "https://www.youtube-nocookie.com/embed/" +
        trigger.dataset.video +
        "?autoplay=1";
      trigger.replaceWith(frame);
      frame.focus();
    }),
  );

  const copy = $("#copy-email");
  const copied = $("#copied");
  let clearStatus;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      copied.textContent = "Email copied";
      copy.querySelector("use").setAttribute("href", "#check");
    } catch {
      const range = document.createRange();
      range.selectNodeContents($("#email"));
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copied.textContent = "Email selected. Use Copy to save it.";
    }
    clearTimeout(clearStatus);
    clearStatus = setTimeout(() => {
      copied.textContent = "";
      copy.querySelector("use").setAttribute("href", "#copy");
    }, 3500);
  });

  const pkt = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Karachi",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  function updateTime() {
    const now = new Date();
    $("#clock").textContent = pkt.format(now) + " PKT";
    $("#clock").dateTime = now.toISOString();
    $("#year").textContent = now.getFullYear();
  }
  updateTime();
  setInterval(updateTime, 15000);
  highlight();

  const repo = "https://github.com/asimayazmrd0987-glitch/DevOps-Projects";
  const format = (iso) =>
    new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  function anchor(url, label) {
    const a = document.createElement("a");
    a.href = url;
    a.textContent = label;
    return a;
  }
  let pending;
  function getData() {
    if (!pending)
      pending = fetch("/api/status", { signal: AbortSignal.timeout(12000) })
        .then((res) => {
          if (!res.ok) throw Error();
          return res.json();
        })
        .finally(() => {
          pending = null;
        });
    return pending;
  }
  const resultText = (s) =>
    s.code ? "HTTP " + s.code + " · " + s.ms + " ms" : "No response";
  function terminalData(logOnly) {
    getData()
      .then((data) => {
        const text = logOnly
          ? data.commits.map((c) => c.sha.slice(0, 7) + " " + c.title)
          : [
              "Checked " + format(data.checked),
              "CI · " + (data.run?.state || "unavailable"),
              ...data.services.map((s) => s.name + " · " + resultText(s)),
            ];
        print(text.join("\n") || "No public commits available.");
        log.scrollTop = log.scrollHeight;
      })
      .catch(() => print("Public data unavailable. Try again later."));
    return "Reading public data…";
  }
  async function refresh() {
    const button = $("#refresh");
    button.disabled = true;
    const message = $("#status-time");
    message.textContent = "Checking public services…";
    try {
      const data = await getData();
      const run = data.run;
      $("#run").replaceChildren(
        anchor(
          repo + "/actions" + (run ? "/runs/" + run.id : ""),
          run
            ? run.name +
                " · " +
                run.state +
                (Number.isFinite(run.seconds)
                  ? " · " + run.seconds + "s"
                  : "") +
                " ↗"
            : "Runs unavailable · GitHub ↗",
        ),
      );
      const image = data.image;
      $("#image-size").textContent = image?.bytes
        ? (image.bytes / 1048576).toFixed(1) +
          " MiB · " +
          image.version +
          " · " +
          format(image.at)
        : "No published measurement";
      $("#services").replaceChildren(
        ...data.services.map((s) => {
          const row = document.createElement("div");
          const value = document.createElement("span");
          value.textContent = resultText(s);
          value.className =
            s.code >= 200 && s.code < 300 ? "positive" : "attention";
          row.append(s.name, value);
          if (s.count) {
            const detail = document.createElement("small");
            detail.textContent =
              ((100 * s.passed) / s.count).toFixed(1) +
              "% · " +
              s.count +
              " samples";
            row.append(detail);
          }
          return row;
        }),
      );
      $("#uptime").textContent = data.lastSample
        ? "30-day sample success · last sample " + format(data.lastSample)
        : "Response time from the server. No historical samples yet.";
      $("#commits").replaceChildren(
        ...(data.commits.length
          ? data.commits.map((c) =>
              anchor(
                repo + "/commit/" + c.sha,
                c.sha.slice(0, 7) + " · " + c.title,
              ),
            )
          : [
              anchor(
                repo + "/commits/main/",
                "History unavailable · GitHub ↗",
              ),
            ]),
      );
      message.textContent =
        "Checked " +
        format(data.checked) +
        " · Homepage responses · Cached for 5 min";
    } catch {
      message.textContent =
        "Live checks unavailable. Open GitHub for the latest activity.";
    } finally {
      button.disabled = false;
    }
  }
  if (home) {
    $("#build").textContent =
      meta.environment + " · " + meta.build + " · " + format(meta.date);
    $("#refresh").hidden = false;
    $("#refresh").addEventListener("click", refresh);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            observer.disconnect();
            refresh();
          }
        },
        { rootMargin: "400px" },
      );
      observer.observe($("#status"));
    } else refresh();
  }

  // This is a local portfolio navigator. Commands never execute code or contact a server.
  if (!supportsDialog) return;
  const line = $("#line");
  const output = $("#output");
  const log = $(".term-log");
  const history = [];
  let pos = 0;
  let draft = "";
  const projects = meta.projects
    .map(([id, name], i) => i + 1 + "  " + name)
    .join("\n");
  const skills =
    "Linux, Docker, Compose, Kubernetes, Nginx, Jenkins, GitHub Actions, C++, Python, Bash, JavaScript, SQL. Learning AWS.";
  const contact = JSON.stringify(
    {
      email,
      github: "asimayazmrd0987-glitch",
      linkedin: "asim-ayaz0",
      location: "Mardan, Pakistan",
    },
    null,
    2,
  );
  const bio =
    "Asim Ayaz · DevOps & Cloud Engineering\nComputer science student at UET Mardan.\nI work with Linux, Docker and Jenkins.";
  const help = [
    "whoami            Read my bio",
    "skills            List my tools",
    "projects          List projects",
    "open 1            View a numbered project",
    "open about        Jump to a page section",
    "contact           Show my contact details",
    "ls, cat <file>    Browse profile files",
    "neofetch, resume, certifications, experience, roadmap",
    "docker ps, kubectl get pods (simulations)",
    "status, git log (public data), theme",
    "date, uname -a, echo <text>, clear, exit",
    "Use the up and down keys for command history.",
  ].join("\n");

  function print(text, command = false) {
    const row = document.createElement("div");
    if (command) {
      row.className = "cmd";
      const prompt = document.createElement("b");
      prompt.textContent = "asim@portfolio:~$ ";
      row.append(prompt);
    }
    row.append(document.createTextNode(text));
    output.append(row);
    while (output.childElementCount > 120) output.firstElementChild.remove();
  }
  function go(section) {
    const target = [
      "home",
      "projects",
      "contact",
      "about",
      "skills",
      "notes",
      "status",
      "credentials",
    ].includes(section);
    if (!target)
      return "Try open home, projects, about, skills, contact or a project number.";
    shell.close();
    location.href = "/#" + section;
  }
  function run(input) {
    const [command, arg] = input.toLowerCase().split(/\s+/);
    switch (command) {
      case "neofetch":
        return (
          bio +
          "\nOS      Fedora Linux\nFocus   Containers & automation\nLab     Kubernetes & AWS"
        );
      case "resume":
        location.href = "/assets/Asim-Ayaz-Resume.pdf";
        return;
      case "certifications":
        return "System administration · Metapi. CCNA fundamentals coursework.";
      case "roadmap":
        return "Linux → Docker → CI → Kubernetes → AWS IAM, EC2 & S3 → DevSecOps";
      case "experience":
        return "Student Management System · Team lead\nGOA Tek · Data mining internship\nAlgoHub Software House · Internship";
      case "theme":
        shell.classList.toggle("green");
        return "Terminal theme changed.";
      case "docker":
        return arg === "ps"
          ? "SIMULATION · QuoteVault services\nquotevault-nginx   nginx:alpine\nquotevault-app     Flask\nquotevault-db      postgres:16"
          : "Try docker ps";
      case "kubectl":
        return /^kubectl get pods$/i.test(input)
          ? "SIMULATION · k8s-cafe desired layout\nfrontend × 2 · backend × 2 · redis × 1"
          : "Try kubectl get pods";
      case "git":
        if (arg !== "log") return "Try git log";
        return terminalData(true);
      case "status":
        return terminalData(false);
      case "help":
        return help;
      case "whoami":
      case "about":
        return bio;
      case "skills":
        return skills;
      case "projects":
        return projects + "\nType open followed by a project number.";
      case "contact":
        return contact;
      case "ls":
        return "about.txt   skills.txt   projects/   contact.json";
      case "cat":
        return (
          new Map([
            ["about.txt", bio],
            ["skills.txt", skills],
            ["contact.json", contact],
          ]).get(arg) || "File not found. Type ls to list files."
        );
      case "date": {
        const today = new Date();
        return (
          today.toLocaleDateString("en-GB", {
            timeZone: "Asia/Karachi",
            dateStyle: "long",
          }) +
          " · " +
          pkt.format(today) +
          " PKT in Mardan"
        );
      }
      case "uname":
        return "Linux · Asim’s portfolio simulator";
      case "echo":
        return input.slice(4).trimStart();
      case "sudo":
        return arg === "hire-me" ? go("contact") : "Try sudo hire-me.";
      case "open":
        if (/^\d+$/.test(arg)) {
          const card = meta.projects[Number(arg) - 1];
          if (!card) return "Type projects to see valid numbers.";
          shell.close();
          location.href = "/projects/" + card[0] + "/";
          return;
        }
        return go(arg);
      case "clear":
        output.replaceChildren();
        return;
      case "exit":
        shell.close();
        return;
      default:
        return "Unknown command. Type help for a list of commands.";
    }
  }
  function submit(value) {
    const input = value.trim();
    if (!input) return;
    line.value = "";
    if (history.at(-1) !== input) history.push(input);
    if (history.length > 60) history.shift();
    pos = history.length;
    draft = "";
    print(input, true);
    const result = run(input);
    if (result !== undefined) print(result);
    if (shell.open) {
      line.focus({ preventScroll: true });
      log.scrollTop = log.scrollHeight;
    }
  }
  function openTerminal(command) {
    showMenu(false);
    shell.showModal();
    line.focus({ preventScroll: true });
    if (command) submit(command);
  }
  all("[data-terminal]").forEach((button) => {
    button.hidden = false;
    button.addEventListener("click", () =>
      openTerminal(button.dataset.terminal),
    );
  });
  all(".examples button").forEach((button) =>
    button.addEventListener("click", () => submit(button.textContent)),
  );
  $("#command").addEventListener("submit", (e) => {
    e.preventDefault();
    submit(line.value);
  });
  line.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    if (pos === history.length) draft = line.value;
    pos = Math.max(
      0,
      Math.min(history.length, pos + (e.key === "ArrowUp" ? -1 : 1)),
    );
    line.value = history[pos] ?? draft;
    line.setSelectionRange(line.value.length, line.value.length);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("visible")) {
      showMenu(false);
      toggle.focus();
    }
    if (e.key !== "`" || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if (e.target.matches("input:not(#line), textarea, [contenteditable]"))
      return;
    e.preventDefault();
    if (shell.open) shell.close();
    else openTerminal();
  });
})();
