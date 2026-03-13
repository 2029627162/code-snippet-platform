package com.cuiwenhao.codesnippet.user;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank @Email String email,
        @NotBlank @Size(min = 2, max = 40) String displayName,
        @NotBlank @Size(min = 6, max = 32) String password
) {
}

