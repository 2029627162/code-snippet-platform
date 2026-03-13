package com.cuiwenhao.codesnippet.community;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AnnouncementRequest(
        @NotBlank @Size(max = 120) String title,
        @NotBlank @Size(max = 600) String content,
        @NotBlank @Size(max = 20) String level) {
}
