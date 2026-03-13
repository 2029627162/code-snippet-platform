package com.cuiwenhao.codesnippet.user;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank @Size(min = 2, max = 40) String displayName,
        @Size(max = 80) String organization,
        @Size(max = 80) String location,
        @Size(max = 500) String bio) {
}
