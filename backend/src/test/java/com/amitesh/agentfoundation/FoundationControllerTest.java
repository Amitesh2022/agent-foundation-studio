package com.amitesh.agentfoundation;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.springframework.test.web.servlet.setup.MockMvcBuilders.standaloneSetup;

class FoundationControllerTest {
    private MockMvc mvc;
    @BeforeEach void setUp() { mvc = standaloneSetup(new FoundationController(new FoundationService())).setControllerAdvice(new ApiExceptionHandler()).build(); }

    @Test void returnsFoundationModules() throws Exception {
        mvc.perform(get("/api/foundation")).andExpect(status().isOk()).andExpect(jsonPath("$.tools[0].name").exists()).andExpect(jsonPath("$.prompts[0].template").exists()).andExpect(jsonPath("$.workflows[0].steps[0].type").exists());
    }

    @Test void createsValidatedWorkflow() throws Exception {
        mvc.perform(post("/api/workflows").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"Evidence response\",\"description\":\"Prepare a sourced response\"}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("DRAFT")).andExpect(jsonPath("$.steps.length()").value(2));
    }

    @Test void rejectsIncompleteWorkflow() throws Exception {
        mvc.perform(post("/api/workflows").contentType(MediaType.APPLICATION_JSON).content("{\"name\":\"\",\"description\":\"\"}"))
            .andExpect(status().isBadRequest()).andExpect(jsonPath("$.message").exists());
    }

    @Test void executesWorkflowWithTrace() throws Exception {
        mvc.perform(post("/api/runs").contentType(MediaType.APPLICATION_JSON).content("{\"workflowId\":\"customer-insight\",\"input\":\"Summarise feedback\"}"))
            .andExpect(status().isCreated()).andExpect(jsonPath("$.status").value("COMPLETED")).andExpect(jsonPath("$.trace.length()").value(4));
    }
}
