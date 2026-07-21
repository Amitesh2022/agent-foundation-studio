package com.amitesh.agentfoundation;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.Map;

@RestControllerAdvice
class ApiExceptionHandler {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    Map<String, Object> validation(MethodArgumentNotValidException error) {
        String message = error.getBindingResult().getFieldErrors().stream().findFirst().map(item -> item.getDefaultMessage()).orElse("Check the request");
        return Map.of("timestamp", Instant.now().toString(), "status", 400, "message", message);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    Map<String, Object> missing(IllegalArgumentException error) {
        return Map.of("timestamp", Instant.now().toString(), "status", 404, "message", error.getMessage());
    }
}
