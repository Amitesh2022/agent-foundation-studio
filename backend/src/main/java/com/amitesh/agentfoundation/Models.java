package com.amitesh.agentfoundation;

import jakarta.validation.constraints.NotBlank;
import java.time.Instant;
import java.util.List;

record ToolDefinition(String id, String name, String description, String category, boolean enabled) {}
record PromptTemplate(String id, String name, String purpose, String template, List<String> variables) {}
record WorkflowStep(String id, String name, String type, String detail) {}
record AgentWorkflow(String id, String name, String description, String status, List<WorkflowStep> steps, int successRate, String lastRun) {}
record AgentRun(String id, String workflowId, String workflowName, String input, String status, String output, int durationMs, Instant startedAt, List<String> trace) {}
record FoundationResponse(List<ToolDefinition> tools, List<PromptTemplate> prompts, List<AgentWorkflow> workflows, List<AgentRun> runs) {}
record CreateWorkflowRequest(@NotBlank(message = "Name is required") String name, @NotBlank(message = "Description is required") String description) {}
record RunRequest(@NotBlank(message = "Workflow is required") String workflowId, @NotBlank(message = "Input is required") String input) {}
record ToolUpdateRequest(boolean enabled) {}
