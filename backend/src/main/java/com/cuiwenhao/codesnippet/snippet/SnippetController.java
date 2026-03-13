package com.cuiwenhao.codesnippet.snippet;

import com.cuiwenhao.codesnippet.security.AuthenticatedUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/snippets")
public class SnippetController {

    private final SnippetService snippetService;

    public SnippetController(SnippetService snippetService) {
        this.snippetService = snippetService;
    }

    @GetMapping
    public List<SnippetResponse> list(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String visibility) {
        return snippetService.listForUser(user.userId(), q, language, visibility);
    }

    @GetMapping("/{id}")
    public SnippetResponse detail(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id) {
        return snippetService.getById(user.userId(), id);
    }

    @GetMapping("/{id}/versions")
    public List<SnippetVersionResponse> versions(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id) {
        return snippetService.listVersions(user.userId(), id);
    }

    @PostMapping
    public SnippetResponse create(@AuthenticationPrincipal AuthenticatedUser user, @Valid @RequestBody SnippetRequest request) {
        return snippetService.create(user.userId(), request);
    }

    @PutMapping("/{id}")
    public SnippetResponse update(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @Valid @RequestBody SnippetRequest request) {
        return snippetService.update(user.userId(), id, request);
    }

    @PostMapping("/{id}/versions/{versionId}/restore")
    public SnippetResponse restoreVersion(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @PathVariable Long versionId) {
        return snippetService.restoreVersion(user.userId(), id, versionId);
    }

    @DeleteMapping("/{id}/versions/{versionId}")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteVersion(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @PathVariable Long versionId) {
        snippetService.deleteVersion(user.userId(), id, versionId);
    }

    @DeleteMapping("/{id}")
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id) {
        snippetService.delete(user.userId(), id);
    }
}
