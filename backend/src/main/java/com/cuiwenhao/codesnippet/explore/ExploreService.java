package com.cuiwenhao.codesnippet.explore;

import com.cuiwenhao.codesnippet.security.AuthenticatedUser;
import com.cuiwenhao.codesnippet.snippet.Snippet;
import com.cuiwenhao.codesnippet.snippet.SnippetRepository;
import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import com.cuiwenhao.codesnippet.snippet.SnippetResponseFactory;
import com.cuiwenhao.codesnippet.snippet.SnippetVisibility;
import com.cuiwenhao.codesnippet.user.UserAccount;
import com.cuiwenhao.codesnippet.user.UserRepository;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ExploreService {

    private final SnippetRepository snippetRepository;
    private final UserRepository userRepository;
    private final SnippetFavoriteRepository snippetFavoriteRepository;
    private final SnippetStarRepository snippetStarRepository;
    private final SearchHistoryRepository searchHistoryRepository;
    private final SnippetResponseFactory snippetResponseFactory;

    public ExploreService(
            SnippetRepository snippetRepository,
            UserRepository userRepository,
            SnippetFavoriteRepository snippetFavoriteRepository,
            SnippetStarRepository snippetStarRepository,
            SearchHistoryRepository searchHistoryRepository,
            SnippetResponseFactory snippetResponseFactory) {
        this.snippetRepository = snippetRepository;
        this.userRepository = userRepository;
        this.snippetFavoriteRepository = snippetFavoriteRepository;
        this.snippetStarRepository = snippetStarRepository;
        this.searchHistoryRepository = searchHistoryRepository;
        this.snippetResponseFactory = snippetResponseFactory;
    }

    @Transactional(readOnly = true)
    public ExploreSnippetPageResponse listPublicSnippets(
            AuthenticatedUser user,
            String q,
            String language,
            String techCategory,
            String tag,
            String sort,
            int page,
            int size) {
        Long currentUserId = user == null ? null : user.userId();
        List<Snippet> snippets = snippetRepository.findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility.PUBLIC).stream()
                .filter(snippet -> matchesSearch(snippet, q))
                .filter(snippet -> matchesLanguage(snippet, language))
                .filter(snippet -> matchesCategory(snippet, techCategory))
                .filter(snippet -> matchesTag(snippet, tag))
                .sorted(resolveComparator(sort))
                .toList();

        int normalizedSize = Math.max(1, Math.min(size, 20));
        long totalElements = snippets.size();
        int totalPages = totalElements == 0 ? 1 : (int) Math.ceil((double) totalElements / normalizedSize);
        int normalizedPage = Math.max(1, Math.min(page, totalPages));
        int fromIndex = (normalizedPage - 1) * normalizedSize;
        int toIndex = Math.min(fromIndex + normalizedSize, snippets.size());

        List<SnippetResponse> content = snippets.subList(fromIndex, toIndex).stream()
                .map(snippet -> snippetResponseFactory.toResponse(snippet, currentUserId))
                .toList();

        return new ExploreSnippetPageResponse(
                content,
                normalizedPage,
                normalizedSize,
                totalElements,
                totalPages,
                normalizedPage == 1,
                normalizedPage == totalPages);
    }

    @Transactional
    public ExploreSnippetPageResponse searchPublicSnippets(
            AuthenticatedUser user,
            String q,
            String language,
            String techCategory,
            String tag,
            String sort,
            int page,
            int size) {
        if (user != null && q != null && !q.isBlank()) {
            recordSearch(user.userId(), q);
        }
        return listPublicSnippets(user, q, language, techCategory, tag, sort, page, size);
    }

    @Transactional
    public SnippetResponse getPublicSnippetDetail(AuthenticatedUser user, Long snippetId) {
        Long currentUserId = user == null ? null : user.userId();
        Snippet snippet = getPublicSnippet(snippetId);
        snippet.setViewCount(snippet.getViewCount() + 1);
        Snippet saved = snippetRepository.save(snippet);
        return snippetResponseFactory.toResponse(saved, currentUserId);
    }

    @Transactional(readOnly = true)
    public ExploreMetaResponse getMeta() {
        List<Snippet> snippets = snippetRepository.findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility.PUBLIC);
        List<FacetItem> categories = toFacetItems(snippets.stream()
                .collect(Collectors.groupingBy(Snippet::getTechCategory, Collectors.counting())));
        List<FacetItem> languages = toFacetItems(snippets.stream()
                .collect(Collectors.groupingBy(Snippet::getLanguage, Collectors.counting())));
        List<FacetItem> popularTags = toFacetItems(snippets.stream()
                .flatMap(snippet -> snippet.getTags().stream())
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting())));
        List<FacetItem> hotKeywords = toFacetItems(searchHistoryRepository.findAll().stream()
                .collect(Collectors.groupingBy(SearchHistory::getKeyword, Collectors.counting())));

        return new ExploreMetaResponse(
                limitFacetItems(categories, 8),
                limitFacetItems(languages, 8),
                limitFacetItems(popularTags, 10),
                limitFacetItems(hotKeywords, 10));
    }

    @Transactional(readOnly = true)
    public List<SearchHistoryItem> getSearchHistory(Long userId) {
        return searchHistoryRepository.findTop8ByUserIdOrderBySearchedAtDesc(userId).stream()
                .map(item -> new SearchHistoryItem(item.getKeyword(), item.getSearchedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<SnippetResponse> listFavorites(Long userId) {
        return snippetFavoriteRepository.findAllByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(SnippetFavorite::getSnippet)
                .map(snippet -> snippetResponseFactory.toResponse(snippet, userId))
                .toList();
    }

    @Transactional
    public ToggleStateResponse toggleFavorite(Long userId, Long snippetId) {
        Snippet snippet = getPublicSnippet(snippetId);
        return snippetFavoriteRepository.findByUserIdAndSnippetId(userId, snippet.getId())
                .map(existing -> {
                    snippetFavoriteRepository.delete(existing);
                    return new ToggleStateResponse(false);
                })
                .orElseGet(() -> {
                    SnippetFavorite favorite = new SnippetFavorite();
                    favorite.setSnippet(snippet);
                    favorite.setUser(getUser(userId));
                    snippetFavoriteRepository.save(favorite);
                    return new ToggleStateResponse(true);
                });
    }

    @Transactional
    public ToggleStateResponse toggleStar(Long userId, Long snippetId) {
        Snippet snippet = getPublicSnippet(snippetId);
        return snippetStarRepository.findByUserIdAndSnippetId(userId, snippet.getId())
                .map(existing -> {
                    snippetStarRepository.delete(existing);
                    snippet.setStarCount(Math.max(0, snippet.getStarCount() - 1));
                    snippetRepository.save(snippet);
                    return new ToggleStateResponse(false);
                })
                .orElseGet(() -> {
                    SnippetStar star = new SnippetStar();
                    star.setSnippet(snippet);
                    star.setUser(getUser(userId));
                    snippetStarRepository.save(star);
                    snippet.setStarCount(snippet.getStarCount() + 1);
                    snippetRepository.save(snippet);
                    return new ToggleStateResponse(true);
                });
    }

    private void recordSearch(Long userId, String keyword) {
        String normalized = keyword.trim().toLowerCase();
        if (normalized.isBlank()) {
            return;
        }

        SearchHistory history = searchHistoryRepository.findByUserIdAndKeyword(userId, normalized)
                .orElseGet(SearchHistory::new);
        history.setUser(getUser(userId));
        history.setKeyword(normalized);
        searchHistoryRepository.save(history);
    }

    private UserAccount getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private Snippet getPublicSnippet(Long snippetId) {
        Snippet snippet = snippetRepository.findById(snippetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Snippet not found"));
        if (snippet.getVisibility() != SnippetVisibility.PUBLIC) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Snippet is not public");
        }
        return snippet;
    }

    private boolean matchesSearch(Snippet snippet, String q) {
        if (q == null || q.isBlank()) {
            return true;
        }
        String source = String.join(
                        " ",
                        snippet.getTitle(),
                        snippet.getLanguage(),
                        snippet.getTechCategory(),
                        snippet.getDescription(),
                        snippet.getUsageScenario(),
                        String.join(" ", snippet.getTags()))
                .toLowerCase();
        return source.contains(q.trim().toLowerCase());
    }

    private boolean matchesLanguage(Snippet snippet, String language) {
        return language == null || language.isBlank() || language.equalsIgnoreCase("All")
                || snippet.getLanguage().equalsIgnoreCase(language);
    }

    private boolean matchesCategory(Snippet snippet, String techCategory) {
        return techCategory == null || techCategory.isBlank() || techCategory.equalsIgnoreCase("All")
                || snippet.getTechCategory().equalsIgnoreCase(techCategory);
    }

    private boolean matchesTag(Snippet snippet, String tag) {
        return tag == null || tag.isBlank() || tag.equalsIgnoreCase("All")
                || snippet.getTags().stream().anyMatch(item -> item.equalsIgnoreCase(tag));
    }

    private Comparator<Snippet> resolveComparator(String sort) {
        if ("popular".equalsIgnoreCase(sort)) {
            return Comparator.comparingInt(Snippet::getStarCount)
                    .reversed()
                    .thenComparing(Snippet::getCreatedAt, Comparator.reverseOrder())
                    .thenComparing(Snippet::getId, Comparator.reverseOrder());
        }
        return Comparator.comparing(Snippet::getCreatedAt, Comparator.reverseOrder())
                .thenComparing(Snippet::getId, Comparator.reverseOrder());
    }

    private List<FacetItem> toFacetItems(Map<String, Long> source) {
        return source.entrySet().stream()
                .map(entry -> new FacetItem(entry.getKey(), entry.getValue()))
                .sorted(Comparator.comparingLong(FacetItem::count).reversed().thenComparing(FacetItem::label))
                .toList();
    }

    private List<FacetItem> limitFacetItems(List<FacetItem> items, int limit) {
        return items.stream().limit(limit).toList();
    }
}
