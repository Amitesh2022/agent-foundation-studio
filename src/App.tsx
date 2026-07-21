import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, Route, Routes } from 'react-router-dom'
import './App.css'

type Tool = { id: string; name: string; description: string; category: string; enabled: boolean }
type Prompt = { id: string; name: string; purpose: string; template: string; variables: string[] }
type Step = { id: string; name: string; type: 'prompt' | 'tool' | 'decision'; detail: string }
type Workflow = { id: string; name: string; description: string; status: string; steps: Step[]; successRate: number; lastRun: string }
type Run = { id: string; workflowId: string; workflowName: string; input: string; status: string; output: string; durationMs: number; startedAt: string; trace: string[] }
type Foundation = { tools: Tool[]; prompts: Prompt[]; workflows: Workflow[]; runs: Run[] }

const API = 'http://localhost:8080/api'
const fetchJson = async <T,>(url: string): Promise<T> => { const response = await fetch(url); if (!response.ok) throw new Error('The Java service could not load this information.'); return response.json() }

function Icon({ name }: { name: string }) {
  const paths: Record<string, string> = {
    grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    prompt: 'M5 4h14v12H9l-4 4V4zm3 4h8M8 12h5',
    tool: 'M14.7 6.3a4 4 0 01-5 5L4 17l3 3 5.7-5.7a4 4 0 005-5l-3 3-3-3 3-3z',
    flow: 'M6 5h6M12 5l-2-2m2 2l-2 2M18 19h-6m0 0l2-2m-2 2l2 2M6 5v14h6',
    run: 'M8 5v14l11-7z', history: 'M4 12a8 8 0 108-8 8 8 0 00-7 4M4 4v5h5M12 8v5l3 2',
  }
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
}

function Shell() {
  return <div className="shell">
    <aside className="sidebar">
      <Link to="/" className="brand"><span className="brand-mark">A</span><span>Agent<span>Foundry</span></span></Link>
      <p className="eyebrow">BUILD WORKSPACE</p>
      <nav aria-label="Main navigation">
        <NavLink to="/" end><Icon name="grid" />Overview</NavLink>
        <NavLink to="/prompts"><Icon name="prompt" />Prompt library</NavLink>
        <NavLink to="/tools"><Icon name="tool" />Tool registry</NavLink>
        <NavLink to="/workflows"><Icon name="flow" />Workflows</NavLink>
        <NavLink to="/runs"><Icon name="history" />Run history</NavLink>
      </nav>
      <div className="sidebar-card"><span className="pulse" /><strong>Java runtime online</strong><small>Spring Boot · port 8080</small></div>
      <div className="profile"><span>AM</span><div><strong>Amitesh</strong><small>Workspace owner</small></div></div>
    </aside>
    <main><Routes><Route path="/" element={<Overview />} /><Route path="/prompts" element={<PromptLibrary />} /><Route path="/tools" element={<ToolRegistry />} /><Route path="/workflows" element={<Workflows />} /><Route path="/runs" element={<RunHistory />} /></Routes></main>
  </div>
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <header className="page-header"><div><p className="eyebrow accent">{eyebrow}</p><h1>{title}</h1><p>{description}</p></div>{action}</header>
}

function Loading() { return <div className="state-card"><span className="loader" /><strong>Loading workspace</strong><p>The Java service is preparing your foundation.</p></div> }
function ErrorState() { return <div className="state-card error"><strong>Java service unavailable</strong><p>Start the full stack with <code>npm run fullstack</code>, then refresh this page.</p></div> }

function Overview() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['foundation'], queryFn: () => fetchJson<Foundation>(`${API}/foundation`) })
  if (isLoading) return <Loading />
  if (isError || !data) return <ErrorState />
  const success = data.runs.length ? Math.round(data.runs.reduce((sum, run) => sum + (run.status === 'COMPLETED' ? 100 : 0), 0) / data.runs.length) : 100
  return <div className="page">
    <PageHeader eyebrow="AGENT APPLICATION FOUNDATION" title="Build reliable agent workflows" description="Design prompts, connect tools, compose steps, and inspect every run from one reusable foundation." action={<Link className="primary-button" to="/workflows"><Icon name="flow" />Create workflow</Link>} />
    <section className="metrics" aria-label="Workspace summary">
      <article><span>Reusable prompts</span><strong>{data.prompts.length}</strong><small><b>↑ 2</b> ready for variables</small></article>
      <article><span>Connected tools</span><strong>{data.tools.filter((tool) => tool.enabled).length}</strong><small><b>Live</b> guarded integrations</small></article>
      <article><span>Active workflows</span><strong>{data.workflows.length}</strong><small><b>Modular</b> reusable steps</small></article>
      <article><span>Run success</span><strong>{success}%</strong><small><b>Traceable</b> recent executions</small></article>
    </section>
    <section className="two-column">
      <article className="panel workflow-preview">
        <div className="panel-heading"><div><p className="eyebrow">WORKFLOW CANVAS</p><h2>Customer insight brief</h2></div><span className="status active">Active</span></div>
        <div className="canvas">
          <div className="node input-node"><span>01</span><div><small>INPUT</small><strong>Research question</strong></div></div><i />
          <div className="node prompt-node"><span>02</span><div><small>PROMPT</small><strong>Evidence planner</strong></div></div><i />
          <div className="node tool-node"><span>03</span><div><small>TOOL</small><strong>Knowledge search</strong></div></div><i />
          <div className="node output-node"><span>04</span><div><small>OUTPUT</small><strong>Executive brief</strong></div></div>
        </div>
        <div className="canvas-footer"><span><i className="dot green" />4 steps validated</span><Link to="/runs">Test workflow →</Link></div>
      </article>
      <article className="panel activity">
        <div className="panel-heading"><div><p className="eyebrow">RECENT RUNS</p><h2>Execution activity</h2></div><Link to="/runs">View all</Link></div>
        {data.runs.slice(0, 4).map((run) => <div className="activity-row" key={run.id}><span className="run-icon"><Icon name="run" /></span><div><strong>{run.workflowName}</strong><small>{run.output}</small></div><div><span className="status completed">{run.status}</span><small>{run.durationMs} ms</small></div></div>)}
      </article>
    </section>
    <section className="panel foundations"><div className="panel-heading"><div><p className="eyebrow">FOUNDATION MODULES</p><h2>Reusable by design</h2></div></div><div className="module-grid">
      {[['prompt','Structured prompts','Typed variables and clear output contracts',data.prompts.length],['tool','Tool integration','Controlled permissions and useful fallbacks',data.tools.length],['flow','Modular workflows','Small steps that compose into larger tasks',data.workflows.length]].map(([icon,title,text,count]) => <Link to={`/${icon === 'prompt' ? 'prompts' : icon === 'tool' ? 'tools' : 'workflows'}`} key={title}><span className={`module-icon ${icon}`}><Icon name={String(icon)} /></span><div><strong>{title}</strong><p>{text}</p></div><b>{count}</b></Link>)}
    </div></section>
  </div>
}

function PromptLibrary() {
  const { data, isLoading, isError } = useQuery({ queryKey: ['foundation'], queryFn: () => fetchJson<Foundation>(`${API}/foundation`) })
  const [query, setQuery] = useState('')
  if (isLoading) return <Loading />; if (isError || !data) return <ErrorState />
  const prompts = data.prompts.filter((prompt) => `${prompt.name} ${prompt.purpose}`.toLowerCase().includes(query.toLowerCase()))
  return <div className="page"><PageHeader eyebrow="PROMPT SYSTEM" title="Prompt library" description="Keep instructions reusable, reviewable, and ready for different workflows." action={<button className="primary-button">+ New template</button>} /><label className="search"><span>⌕</span><input aria-label="Search prompt templates" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search prompt templates" /></label><section className="card-grid">{prompts.map((prompt) => <article className="prompt-card" key={prompt.id}><div><span className="module-icon prompt"><Icon name="prompt" /></span><span className="status ready">Ready</span></div><h2>{prompt.name}</h2><p>{prompt.purpose}</p><pre>{prompt.template}</pre><div className="tags">{prompt.variables.map((variable) => <span key={variable}>{`{{${variable}}}`}</span>)}</div></article>)}</section></div>
}

function ToolRegistry() {
  const client = useQueryClient(); const { data, isLoading, isError } = useQuery({ queryKey: ['foundation'], queryFn: () => fetchJson<Foundation>(`${API}/foundation`) })
  const mutation = useMutation({ mutationFn: async (tool: Tool) => { const response = await fetch(`${API}/tools/${tool.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ enabled: !tool.enabled }) }); if (!response.ok) throw new Error(); return response.json() }, onSuccess: () => client.invalidateQueries({ queryKey: ['foundation'] }) })
  if (isLoading) return <Loading />; if (isError || !data) return <ErrorState />
  return <div className="page"><PageHeader eyebrow="TOOL INTEGRATION" title="Tool registry" description="Control which capabilities an agent can use and make every integration understandable." action={<button className="primary-button">+ Register tool</button>} /><section className="tool-list">{data.tools.map((tool) => <article key={tool.id}><span className="module-icon tool"><Icon name="tool" /></span><div><div><h2>{tool.name}</h2><span>{tool.category}</span></div><p>{tool.description}</p></div><label className="switch"><input aria-label={`Enable ${tool.name}`} type="checkbox" checked={tool.enabled} onChange={() => mutation.mutate(tool)} /><span /></label></article>)}</section></div>
}

function Workflows() {
  const client = useQueryClient(); const { data, isLoading, isError } = useQuery({ queryKey: ['workflows'], queryFn: () => fetchJson<Workflow[]>(`${API}/workflows`) })
  const [open, setOpen] = useState(false); const [name, setName] = useState(''); const [description, setDescription] = useState('')
  const create = useMutation({ mutationFn: async () => { const response = await fetch(`${API}/workflows`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, description }) }); if (!response.ok) throw new Error('Please enter a name and description.'); return response.json() }, onSuccess: () => { client.invalidateQueries({ queryKey: ['workflows'] }); setOpen(false); setName(''); setDescription('') } })
  const submit = (event: FormEvent) => { event.preventDefault(); create.mutate() }
  if (isLoading) return <Loading />; if (isError || !data) return <ErrorState />
  return <div className="page"><PageHeader eyebrow="MODULAR ORCHESTRATION" title="Workflows" description="Compose small prompt, tool, and decision steps into repeatable agent tasks." action={<button className="primary-button" onClick={() => setOpen(true)}>+ Create workflow</button>} /><section className="workflow-list">{data.map((workflow) => <article key={workflow.id}><div className="workflow-title"><span className="module-icon flow"><Icon name="flow" /></span><div><h2>{workflow.name}</h2><p>{workflow.description}</p></div><span className="status active">{workflow.status}</span></div><div className="step-line">{workflow.steps.map((step, index) => <div key={step.id}><span className={step.type}>{index + 1}</span><small>{step.name}</small></div>)}</div><footer><span>{workflow.steps.length} modules</span><span>{workflow.successRate}% success</span><Link to="/runs">Run workflow →</Link></footer></article>)}</section>{open && <div className="modal-backdrop"><form className="modal" onSubmit={submit}><button type="button" aria-label="Close dialog" className="close" onClick={() => setOpen(false)}>×</button><p className="eyebrow accent">NEW WORKFLOW</p><h2>Start with a clear outcome</h2><label>Workflow name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="Example: Policy evidence brief" required /></label><label>What should it accomplish?<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe the repeatable result" required /></label>{create.isError && <p className="form-error">Please complete both fields.</p>}<button className="primary-button" disabled={create.isPending}>{create.isPending ? 'Creating…' : 'Create foundation'}</button></form></div>}</div>
}

function RunHistory() {
  const client = useQueryClient(); const { data, isLoading, isError } = useQuery({ queryKey: ['foundation'], queryFn: () => fetchJson<Foundation>(`${API}/foundation`) })
  const [workflowId, setWorkflowId] = useState(''); const [input, setInput] = useState('Summarise customer feedback and identify the three highest-impact improvements.')
  const run = useMutation({ mutationFn: async () => { const response = await fetch(`${API}/runs`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ workflowId, input }) }); if (!response.ok) throw new Error('Choose a workflow and provide an input.'); return response.json() as Promise<Run> }, onSuccess: () => client.invalidateQueries({ queryKey: ['foundation'] }) })
  const latest = run.data ?? data?.runs[0]
  if (isLoading) return <Loading />; if (isError || !data) return <ErrorState />
  return <div className="page"><PageHeader eyebrow="CONTROLLED EXECUTION" title="Run laboratory" description="Test a workflow with realistic input and inspect the trace returned by the Java service." /><section className="run-layout"><form className="panel run-form" onSubmit={(event) => { event.preventDefault(); run.mutate() }}><h2>Test a workflow</h2><label>Workflow<select aria-label="Workflow" value={workflowId} onChange={(event) => setWorkflowId(event.target.value)} required><option value="">Select a workflow</option>{data.workflows.map((workflow) => <option value={workflow.id} key={workflow.id}>{workflow.name}</option>)}</select></label><label>Task input<textarea aria-label="Task input" value={input} onChange={(event) => setInput(event.target.value)} /></label><button className="primary-button" disabled={run.isPending}><Icon name="run" />{run.isPending ? 'Running modules…' : 'Run workflow'}</button>{run.isError && <p className="form-error">Choose a workflow and enter a task.</p>}</form><article className="panel trace"><div className="panel-heading"><div><p className="eyebrow">LATEST TRACE</p><h2>{latest?.workflowName ?? 'No run selected'}</h2></div>{latest && <span className="status completed">{latest.status}</span>}</div>{latest ? <><p className="run-output">{latest.output}</p><ol>{latest.trace.map((item) => <li key={item}><span>✓</span>{item}</li>)}</ol><footer><span>{latest.durationMs} ms simulated duration</span><span>Run {latest.id}</span></footer></> : <div className="empty">Run a workflow to see its trace.</div>}</article></section><section className="panel history"><div className="panel-heading"><div><p className="eyebrow">RUN HISTORY</p><h2>Recent executions</h2></div></div>{data.runs.map((item) => <div className="history-row" key={item.id}><span className="run-icon"><Icon name="run" /></span><div><strong>{item.workflowName}</strong><small>{item.input}</small></div><span className="status completed">{item.status}</span><b>{item.durationMs} ms</b></div>)}</section></div>
}

export default function App() { return <Shell /> }
