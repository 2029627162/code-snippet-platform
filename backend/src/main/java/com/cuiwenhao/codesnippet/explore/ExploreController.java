package com.cuiwenhao.codesnippet.explore;

import com.cuiwenhao.codesnippet.security.AuthenticatedUser;
import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/explore")
public class ExploreController {

    private final ExploreService exploreService;

    public ExploreController(ExploreService exploreService) {
        this.exploreService = exploreService;
    }

    @GetMapping("/snippets")
    public ExploreSnippetPageResponse listSnippets(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String language,
            @RequestParam(required = false) String techCategory,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "recent") String sort,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "5") int size) {
        return exploreService.searchPublicSnippets(user, q, language, techCategory, tag, sort, page, size);
    }

    @GetMapping("/snippets/{id}")
    public SnippetResponse detail(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id) {
        return exploreService.getPublicSnippetDetail(user, id);
    }

    @GetMapping("/meta")
    public ExploreMetaResponse meta() {
        return exploreService.getMeta();
    }

    @GetMapping("/history")
    public List<SearchHistoryItem> history(@AuthenticationPrincipal AuthenticatedUser user) {
        return exploreService.getSearchHistory(requireUser(user));
    }

    @GetMapping("/favorites")
    public List<SnippetResponse> favorites(@AuthenticationPrincipal AuthenticatedUser user) {
        return exploreService.listFavorites(requireUser(user));
    }

    @PostMapping("/snippets/{id}/favorite")
    public ToggleStateResponse toggleFavorite(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id) {
        return exploreService.toggleFavorite(requireUser(user), id);
    }

    @PostMapping("/snippets/{id}/star")
    public ToggleStateResponse toggleStar(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id) {
        return exploreService.toggleStar(requireUser(user), id);
    }

    private Long requireUser(AuthenticatedUser user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user.userId();
    }
}
