package com.worksphere.backend.dto.auth;

import com.worksphere.backend.model.Role;

public record AuthResponse(
        String token,
        Long id,
        String name,
        String email,
        Role role,
        String department
) {}