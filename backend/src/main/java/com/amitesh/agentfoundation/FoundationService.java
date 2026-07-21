package com.amitesh.agentfoundation;

import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
class FoundationService {
    private final CopyOnWriteArrayList<ToolDefinition> tools = new CopyOnWriteArrayList<>();
    private final CopyOnWriteArrayList<PromptTemplate> prompts = new CopyOnWriteArrayList<>();
    private final CopyOnWriteArrayList<AgentWorkflow> workflows = new CopyOnWriteArrayList<>();
    private final CopyOnWriteArrayList<AgentRun> runs = new CopyOnWriteArrayList<>();

    FoundationService() {
        tools.addAll(List.of(
            new ToolDefinition("knowledge-search", "Knowledge search", "Finds trusted evidence in an approved knowledge collection.", "Retrieval", true),
            new ToolDefinition("policy-check", "Policy guard", "Checks outputs against business rules before delivery.", "Governance", true),
            new ToolDefinition("case-update", "Case updater", "Writes an approved summary back to a service record.", "Action", true),
            new ToolDefinition("human-review", "Human review", "Pauses a workflow when a person must make the final decision.", "Control", true),
            new ToolDefinition("web-research", "Web research", "Collects public sources when the workflow permits external research.", "Research", false)
        ));
        prompts.addAll(List.of(
            new PromptTemplate("evidence-planner", "Evidence planner", "Turns a business question into a clear research plan.", "Plan evidence for {{question}} using {{approved_sources}}.", List.of("question", "approved_sources")),
            new PromptTemplate("brief-writer", "Executive brief writer", "Creates a concise decision brief with sources and open questions.", "Create a {{tone}} brief for {{audience}} from {{evidence}}.", List.of("tone", "audience", "evidence")),
            new PromptTemplate("risk-reviewer", "Risk reviewer", "Checks an answer for missing evidence, policy risks, and unclear claims.", "Review {{draft}} against {{policy}} and return corrections.", List.of("draft", "policy")),
            new PromptTemplate("service-reply", "Service reply", "Drafts an understandable response while keeping a person in control.", "Draft a reply for {{case}} in {{language}} with {{next_step}}.", List.of("case", "language", "next_step"))
        ));
        workflows.addAll(List.of(
            new AgentWorkflow("customer-insight", "Customer insight brief", "Turn customer evidence into a prioritised executive brief.", "ACTIVE", List.of(
                new WorkflowStep("s1", "Plan evidence", "prompt", "Use the evidence planner"),
                new WorkflowStep("s2", "Search knowledge", "tool", "Find approved customer evidence"),
                new WorkflowStep("s3", "Check quality", "decision", "Stop if evidence coverage is weak"),
                new WorkflowStep("s4", "Write brief", "prompt", "Create the final decision brief")
            ), 97, "8 minutes ago"),
            new AgentWorkflow("case-triage", "Service case triage", "Classify a new case and recommend the safest next action.", "ACTIVE", List.of(
                new WorkflowStep("s1", "Understand case", "prompt", "Extract the request and urgency"),
                new WorkflowStep("s2", "Check policy", "tool", "Match the case to service rules"),
                new WorkflowStep("s3", "Route decision", "decision", "Select an owner or human review")
            ), 94, "21 minutes ago"),
            new AgentWorkflow("policy-evidence", "Policy evidence scan", "Collect and review evidence for a policy decision.", "DRAFT", List.of(
                new WorkflowStep("s1", "Research plan", "prompt", "Define evidence questions"),
                new WorkflowStep("s2", "Source search", "tool", "Collect approved sources"),
                new WorkflowStep("s3", "Risk review", "decision", "Flag unsupported conclusions")
            ), 91, "Yesterday")
        ));
        runs.addAll(List.of(
            new AgentRun("run-1048", "customer-insight", "Customer insight brief", "Summarise onboarding feedback", "COMPLETED", "Brief prepared with three prioritised improvements and supporting evidence.", 1240, Instant.now().minusSeconds(480), List.of("Input accepted", "Evidence plan created", "Knowledge search completed", "Policy guard passed", "Brief returned")),
            new AgentRun("run-1047", "case-triage", "Service case triage", "Route a multilingual access request", "COMPLETED", "Case routed to the accessibility service with human review requested.", 890, Instant.now().minusSeconds(1260), List.of("Case understood", "Policy matched", "Human review selected")),
            new AgentRun("run-1046", "policy-evidence", "Policy evidence scan", "Review digital inclusion evidence", "COMPLETED", "Evidence pack created with two open questions clearly marked.", 1615, Instant.now().minusSeconds(3600), List.of("Plan created", "Sources collected", "Quality reviewed", "Pack returned"))
        ));
    }

    FoundationResponse foundation() { return new FoundationResponse(List.copyOf(tools), List.copyOf(prompts), List.copyOf(workflows), List.copyOf(runs)); }

    List<AgentWorkflow> workflows(String query) {
        if (query == null || query.isBlank()) return List.copyOf(workflows);
        String value = query.toLowerCase(Locale.ROOT);
        return workflows.stream().filter(item -> (item.name() + " " + item.description()).toLowerCase(Locale.ROOT).contains(value)).toList();
    }

    AgentWorkflow createWorkflow(CreateWorkflowRequest request) {
        String id = "workflow-" + UUID.randomUUID().toString().substring(0, 8);
        AgentWorkflow workflow = new AgentWorkflow(id, request.name().trim(), request.description().trim(), "DRAFT", List.of(
            new WorkflowStep(id + "-1", "Define input", "prompt", "Clarify the requested outcome"),
            new WorkflowStep(id + "-2", "Human review", "decision", "Confirm the first workflow design")
        ), 100, "Not run yet");
        workflows.add(0, workflow);
        return workflow;
    }

    ToolDefinition updateTool(String id, ToolUpdateRequest request) {
        ToolDefinition current = tools.stream().filter(tool -> tool.id().equals(id)).findFirst().orElseThrow(() -> new IllegalArgumentException("Tool not found"));
        ToolDefinition updated = new ToolDefinition(current.id(), current.name(), current.description(), current.category(), request.enabled());
        tools.replaceAll(tool -> tool.id().equals(id) ? updated : tool);
        return updated;
    }

    List<AgentRun> runs() { return List.copyOf(runs); }

    AgentRun execute(RunRequest request) {
        AgentWorkflow workflow = workflows.stream().filter(item -> item.id().equals(request.workflowId())).findFirst().orElseThrow(() -> new IllegalArgumentException("Workflow not found"));
        List<String> trace = workflow.steps().stream().map(step -> step.name() + " completed: " + step.detail()).toList();
        AgentRun run = new AgentRun("run-" + (1050 + runs.size()), workflow.id(), workflow.name(), request.input().trim(), "COMPLETED", "Workflow completed safely. A structured result is ready for review, with every module recorded in the trace.", 740 + workflow.steps().size() * 135, Instant.now(), trace);
        runs.add(0, run);
        return run;
    }
}
