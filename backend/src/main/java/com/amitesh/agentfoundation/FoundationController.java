package com.amitesh.agentfoundation;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:5173", "http://127.0.0.1:5173"})
class FoundationController {
    private final FoundationService service;
    FoundationController(FoundationService service) { this.service = service; }

    @GetMapping("/foundation") FoundationResponse foundation() { return service.foundation(); }
    @GetMapping("/workflows") List<AgentWorkflow> workflows(@RequestParam(required = false) String query) { return service.workflows(query); }
    @PostMapping("/workflows") @ResponseStatus(HttpStatus.CREATED) AgentWorkflow create(@Valid @RequestBody CreateWorkflowRequest request) { return service.createWorkflow(request); }
    @PutMapping("/tools/{id}") ToolDefinition updateTool(@PathVariable String id, @RequestBody ToolUpdateRequest request) { return service.updateTool(id, request); }
    @GetMapping("/runs") List<AgentRun> runs() { return service.runs(); }
    @PostMapping("/runs") @ResponseStatus(HttpStatus.CREATED) AgentRun run(@Valid @RequestBody RunRequest request) { return service.execute(request); }
}
