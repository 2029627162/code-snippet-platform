package com.cuiwenhao.codesnippet.community;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentRequest(Long parentCommentId, @NotBlank @Size(max = 500) String content) {
}
