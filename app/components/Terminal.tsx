"use client";

import { useState } from "react";
import { Terminal as TerminalIcon, Copy, Check } from "lucide-react";

export function TerminalPlayground() {
  const [activeTab, setActiveTab] = useState<"profile" | "cli" | "json">("profile");
  const [copied, setCopied] = useState(false);
  const [cliInput, setCliInput] = useState("");
  const [cliLogs, setCliLogs] = useState<Array<{ text: string; type: "input" | "output" | "accent" }>>([
    { text: "Prakhar CLI v2.0 initialized. Type 'help' or click quick commands below.", type: "accent" },
  ]);

  const handleCopy = () => {
    const codeText = activeTab === "profile" 
      ? profileCode 
      : activeTab === "json" 
      ? jsonCode 
      : cliLogs.map(l => `${l.type === 'input' ? '$ ' : '> '}${l.text}`).join('\n');
    
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const executeCommand = (cmd: string) => {
    const trimmed = cmd.trim().toLowerCase();
    if (!trimmed) return;

    const newLogs = [...cliLogs, { text: cmd, type: "input" as const }];

    switch (trimmed) {
      case "help":
        newLogs.push({ text: "Available commands: bio, skills, projects, education, certs, contact, clear", type: "output" });
        break;
      case "bio":
        newLogs.push({ text: "Prakhar Piyush | B.Tech CSE @ Adamas University Kolkata (CGPA: 7.26)", type: "output" });
        newLogs.push({ text: "Summary: CS student with hands-on experience in Python, Java, JS, Flask, SQL, React, Next.js & ML.", type: "output" });
        break;
      case "skills":
        newLogs.push({ text: "Languages: Python, Java, JavaScript | Core: OOP, Data Structures", type: "accent" });
        newLogs.push({ text: "Frontend/Backend: React.js, Next.js, Flask, REST APIs, HTML5/CSS3", type: "output" });
        newLogs.push({ text: "Databases & Tools: SQL, PostgreSQL, Supabase, MongoDB, Git, GitHub, VS Code", type: "output" });
        break;
      case "projects":
        newLogs.push({ text: "1. Crowd Density Monitoring & Alert System [github.com/PrakharpCse/crowd-density-monitoring-system]", type: "accent" });
        newLogs.push({ text: "   Tech: ESP32 + IR Sensors + Flask REST APIs + JavaScript Dashboard", type: "output" });
        newLogs.push({ text: "2. Plant Disease Detection System (Python + ML + Tomato Leaf Classification)", type: "output" });
        newLogs.push({ text: "3. Student Rental Platform (Next.js + Supabase + Auth + SQL)", type: "output" });
        break;
      case "education":
        newLogs.push({ text: "Adamas University, Kolkata — B.Tech in CSE (2023–2027) | CGPA: 7.26", type: "accent" });
        break;
      case "certs":
        newLogs.push({ text: "• QSpiders: 6-Week Java & SQL Training", type: "accent" });
        newLogs.push({ text: "• AWS Academy Graduate: Machine Learning Foundations", type: "output" });
        newLogs.push({ text: "• Google Cloud: Google Cloud Arcade", type: "output" });
        newLogs.push({ text: "• Infosys Springboard: Mobile App Dev using Flutter", type: "output" });
        break;
      case "contact":
        newLogs.push({ text: "Email: prakharcse1@gmail.com | GitHub: github.com/PrakharpCse", type: "accent" });
        break;
      case "clear":
        setCliLogs([]);
        setCliInput("");
        return;
      default:
        newLogs.push({ text: `Command not found: '${trimmed}'. Type 'help' for options.`, type: "output" });
    }

    setCliLogs(newLogs);
    setCliInput("");
  };

  const profileCode = `class Developer:
    def __init__(self):
        self.name = "Prakhar Piyush"
        self.degree = "B.Tech in CSE"
        self.university = "Adamas University, Kolkata (2023-2027)"
        self.cgpa = 7.26
        self.skills = ["Python", "Java", "JavaScript", "Flask", "React", "Next.js", "SQL", "Supabase"]
        self.github = "github.com/PrakharpCse"
        self.status = "Seeking entry-level technical & developer roles"

prakhar = Developer()
print(f"Loaded profile: {prakhar.name} ({prakhar.degree})")`;

  const jsonCode = `{
  "developer": "Prakhar Piyush",
  "role": "Computer Science & Engineering Student",
  "education": {
    "degree": "B.Tech in Computer Science and Engineering",
    "institution": "Adamas University, Kolkata",
    "cgpa": "7.26 / 10",
    "years": "2023 - 2027"
  },
  "skills": {
    "languages": ["Python", "Java", "JavaScript"],
    "frontend": ["React.js", "Next.js", "HTML5", "CSS3"],
    "backend": ["Flask", "REST APIs"],
    "databases": ["SQL", "PostgreSQL", "Supabase", "MongoDB"],
    "tools": ["Git", "GitHub", "VS Code"]
  }
}`;

  return (
    <div className="w-full rounded-2xl overflow-hidden bento-card border border-white/10 shadow-2xl bg-[#090b10]">
      {/* Terminal Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-[#11141c] border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/80" />
          <div className="w-3 h-3 rounded-full bg-green-500/80" />
          <span className="ml-2 text-xs font-mono text-slate-400 flex items-center gap-1.5">
            <TerminalIcon className="w-3.5 h-3.5 text-[#e65c24]" />
            prakhar@dev-station:~
          </span>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1 bg-[#0c0e14] p-1 rounded-lg border border-white/5">
          <button
            onClick={() => setActiveTab("profile")}
            className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all ${
              activeTab === "profile"
                ? "bg-[#e65c24] text-white font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            prakhar.py
          </button>
          <button
            onClick={() => setActiveTab("cli")}
            className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all ${
              activeTab === "cli"
                ? "bg-[#e65c24] text-white font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            interactive_cli
          </button>
          <button
            onClick={() => setActiveTab("json")}
            className={`px-2.5 py-1 text-xs font-mono rounded-md transition-all ${
              activeTab === "json"
                ? "bg-[#e65c24] text-white font-semibold"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            config.json
          </button>
        </div>

        {/* Action button */}
        <button
          onClick={handleCopy}
          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all"
          title="Copy Code"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>

      {/* Terminal Body */}
      <div className="p-4 sm:p-5 font-mono text-xs sm:text-sm min-h-[220px] max-h-[300px] overflow-y-auto leading-relaxed">
        {activeTab === "profile" && (
          <pre className="text-slate-300 whitespace-pre-wrap">
            <code>
              <span className="text-purple-400">class</span>{" "}
              <span className="text-amber-300 font-bold">Developer</span>:{"\n"}
              {"  "}
              <span className="text-purple-400">def</span>{" "}
              <span className="text-blue-400">__init__</span>(self):{"\n"}
              {"    "}self.<span className="text-cyan-300">name</span> ={" "}
              <span className="text-emerald-300">&quot;Prakhar Piyush&quot;</span>{"\n"}
              {"    "}self.<span className="text-cyan-300">degree</span> ={" "}
              <span className="text-emerald-300">&quot;B.Tech in CSE&quot;</span>{"\n"}
              {"    "}self.<span className="text-cyan-300">university</span> ={" "}
              <span className="text-emerald-300">&quot;Adamas University (CGPA: 7.26)&quot;</span>{"\n"}
              {"    "}self.<span className="text-cyan-300">skills</span> = [
              <span className="text-orange-400">&quot;Python&quot;</span>,{" "}
              <span className="text-orange-400">&quot;Java&quot;</span>,{" "}
              <span className="text-orange-400">&quot;React.js&quot;</span>,{" "}
              <span className="text-orange-400">&quot;Next.js&quot;</span>,{" "}
              <span className="text-orange-400">&quot;Flask&quot;</span>,{" "}
              <span className="text-orange-400">&quot;SQL&quot;</span>]{"\n"}
              {"    "}self.<span className="text-cyan-300">github</span> ={" "}
              <span className="text-emerald-300">&quot;github.com/PrakharpCse&quot;</span>{"\n\n"}
              prakhar = <span className="text-amber-300">Developer</span>(){"\n"}
              <span className="text-purple-400">print</span>(f
              <span className="text-emerald-300">&quot;Loaded profile: &#123;prakhar.name&#125; (&#123;prakhar.degree&#125;)&quot;</span>)
            </code>
          </pre>
        )}

        {activeTab === "json" && (
          <pre className="text-slate-300 whitespace-pre-wrap">
            <code>
              {`{\n`}
              {`  "developer": "Prakhar Piyush",\n`}
              {`  "role": "Computer Science & Engineering Student",\n`}
              {`  "education": {\n`}
              {`    "degree": "B.Tech in Computer Science & Engineering",\n`}
              {`    "institution": "Adamas University, Kolkata",\n`}
              {`    "cgpa": "7.26 / 10",\n`}
              {`    "years": "2023 - 2027"\n`}
              {`  },\n`}
              {`  "stack": ["Python", "Java", "JavaScript", "React.js", "Next.js", "Flask", "SQL", "PostgreSQL", "Supabase"]\n`}
              {`}`}
            </code>
          </pre>
        )}

        {activeTab === "cli" && (
          <div className="space-y-2">
            {cliLogs.map((log, index) => (
              <div key={index} className="flex gap-2">
                <span className={log.type === "input" ? "text-cyan-400" : "text-slate-500"}>
                  {log.type === "input" ? "$" : ">"}
                </span>
                <span
                  className={
                    log.type === "input"
                      ? "text-slate-200 font-semibold"
                      : log.type === "accent"
                      ? "text-[#e65c24] font-medium"
                      : "text-slate-300"
                  }
                >
                  {log.text}
                </span>
              </div>
            ))}

            {/* Quick action buttons for CLI */}
            <div className="pt-3 border-t border-white/10 flex flex-wrap gap-1.5">
              {["skills", "projects", "education", "certs", "contact", "clear"].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => executeCommand(cmd)}
                  className="px-2 py-0.5 text-[11px] rounded bg-white/5 hover:bg-[#e65c24]/20 hover:border-[#e65c24]/50 border border-white/10 text-slate-300 hover:text-white transition-all"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* CLI Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                executeCommand(cliInput);
              }}
              className="flex items-center gap-2 pt-2"
            >
              <span className="text-cyan-400 font-bold">$</span>
              <input
                type="text"
                value={cliInput}
                onChange={(e) => setCliInput(e.target.value)}
                placeholder="type command (e.g. skills, projects, certs)..."
                className="flex-1 bg-transparent border-none outline-none text-slate-200 text-xs sm:text-sm font-mono placeholder:text-slate-600"
              />
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
