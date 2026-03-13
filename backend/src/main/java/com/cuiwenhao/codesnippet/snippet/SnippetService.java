package com.cuiwenhao.codesnippet.snippet;

import com.cuiwenhao.codesnippet.community.SnippetCommentRepository;
import com.cuiwenhao.codesnippet.community.SnippetReportRepository;
import com.cuiwenhao.codesnippet.explore.SnippetFavoriteRepository;
import com.cuiwenhao.codesnippet.explore.SnippetStarRepository;
import com.cuiwenhao.codesnippet.user.UserAccount;
import com.cuiwenhao.codesnippet.user.UserRepository;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SnippetService {

    private final SnippetRepository snippetRepository;
    private final UserRepository userRepository;
    private final SnippetVersionRepository snippetVersionRepository;
    private final SnippetResponseFactory snippetResponseFactory;
    private final SnippetFavoriteRepository snippetFavoriteRepository;
    private final SnippetStarRepository snippetStarRepository;
    private final SnippetCommentRepository snippetCommentRepository;
    private final SnippetReportRepository snippetReportRepository;

    public SnippetService(
            SnippetRepository snippetRepository,
            UserRepository userRepository,
            SnippetVersionRepository snippetVersionRepository,
            SnippetResponseFactory snippetResponseFactory,
            SnippetFavoriteRepository snippetFavoriteRepository,
            SnippetStarRepository snippetStarRepository,
            SnippetCommentRepository snippetCommentRepository,
            SnippetReportRepository snippetReportRepository) {
        this.snippetRepository = snippetRepository;
        this.userRepository = userRepository;
        this.snippetVersionRepository = snippetVersionRepository;
        this.snippetResponseFactory = snippetResponseFactory;
        this.snippetFavoriteRepository = snippetFavoriteRepository;
        this.snippetStarRepository = snippetStarRepository;
        this.snippetCommentRepository = snippetCommentRepository;
        this.snippetReportRepository = snippetReportRepository;
    }

    @Transactional(readOnly = true)
    public List<SnippetResponse> listForUser(Long userId, String q, String language, String visibility) {
        return snippetRepository.findAllByAuthorIdOrderByUpdatedAtDesc(userId).stream()
                .filter(snippet -> matchesSearch(snippet, q))
                .filter(snippet -> matchesLanguage(snippet, language))
                .filter(snippet -> matchesVisibility(snippet, visibility))
                .map(snippet -> snippetResponseFactory.toResponse(snippet, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public SnippetResponse getById(Long userId, Long snippetId) {
        return snippetResponseFactory.toResponse(getOwnedSnippet(userId, snippetId), userId);
    }

    @Transactional
    public SnippetResponse create(Long userId, SnippetRequest request) {
        UserAccount author = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Snippet snippet = new Snippet();
        apply(snippet, request);
        snippet.setAuthor(author);
        snippet.setStarCount(0);
        Snippet saved = snippetRepository.save(snippet);
        createVersion(saved);
        return snippetResponseFactory.toResponse(saved, userId);
    }

    @Transactional
    public SnippetResponse update(Long userId, Long snippetId, SnippetRequest request) {
        Snippet snippet = getOwnedSnippet(userId, snippetId);
        apply(snippet, request);
        Snippet saved = snippetRepository.save(snippet);
        createVersion(saved);
        return snippetResponseFactory.toResponse(saved, userId);
    }

    @Transactional(readOnly = true)
    public List<SnippetVersionResponse> listVersions(Long userId, Long snippetId) {
        Snippet snippet = getOwnedSnippet(userId, snippetId);
        return snippetVersionRepository.findAllBySnippetIdOrderByVersionNumberDesc(snippet.getId()).stream()
                .map(this::toVersionResponse)
                .toList();
    }

    @Transactional
    public SnippetResponse restoreVersion(Long userId, Long snippetId, Long versionId) {
        Snippet snippet = getOwnedSnippet(userId, snippetId);
        SnippetVersion version = snippetVersionRepository.findByIdAndSnippetId(versionId, snippetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Snippet version not found"));
        apply(snippet, version);
        Snippet saved = snippetRepository.save(snippet);
        createVersion(saved);
        return snippetResponseFactory.toResponse(saved, userId);
    }

    @Transactional
    public void deleteVersion(Long userId, Long snippetId, Long versionId) {
        Snippet snippet = getOwnedSnippet(userId, snippetId);
        if (snippetVersionRepository.countBySnippetId(snippet.getId()) <= 1) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "At least one version must be retained");
        }

        SnippetVersion version = snippetVersionRepository.findByIdAndSnippetId(versionId, snippetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Snippet version not found"));
        snippetVersionRepository.delete(version);
    }

    @Transactional
    public void delete(Long userId, Long snippetId) {
        Snippet snippet = getOwnedSnippet(userId, snippetId);
        snippetVersionRepository.deleteAllBySnippetId(snippet.getId());
        snippetFavoriteRepository.deleteAllBySnippetId(snippet.getId());
        snippetStarRepository.deleteAllBySnippetId(snippet.getId());
        snippetCommentRepository.deleteAllBySnippetId(snippet.getId());
        snippetReportRepository.deleteAllBySnippetId(snippet.getId());
        snippetRepository.delete(snippet);
    }

    private Snippet getOwnedSnippet(Long userId, Long snippetId) {
        Snippet snippet = snippetRepository.findById(snippetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Snippet not found"));
        if (!snippet.getAuthor().getId().equals(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Snippet does not belong to current user");
        }
        return snippet;
    }

    private void apply(Snippet snippet, SnippetRequest request) {
        String description = request.description().trim();
        String usageScenario = request.usageScenario().trim();
        String codeContent = request.codeContent().trim();

        snippet.setTitle(request.title().trim());
        snippet.setLanguage(request.language().trim());
        snippet.setTechCategory(request.techCategory().trim());
        snippet.setVisibility(request.visibility() == null ? SnippetVisibility.DRAFT : request.visibility());
        snippet.setDifficulty(request.difficulty() == null ? SnippetDifficulty.INTERMEDIATE : request.difficulty());
        snippet.setDescription(description);
        snippet.setExcerpt(resolveExcerpt(request.excerpt(), description, usageScenario));
        snippet.setUsageScenario(usageScenario);
        snippet.setContentMarkdown(resolveContentMarkdown(request.contentMarkdown(), description, usageScenario));
        snippet.setCodeContent(codeContent);
        snippet.setCoverImageUrl(normalizeOptional(request.coverImageUrl()));
        snippet.setTags(request.tags().stream().map(String::trim).filter(tag -> !tag.isBlank()).toList());
    }

    private void apply(Snippet snippet, SnippetVersion version) {
        snippet.setTitle(version.getTitle());
        snippet.setLanguage(version.getLanguage());
        snippet.setTechCategory(version.getTechCategory());
        snippet.setVisibility(version.getVisibility());
        snippet.setDifficulty(version.getDifficulty());
        snippet.setDescription(version.getDescription());
        snippet.setExcerpt(version.getExcerpt());
        snippet.setUsageScenario(version.getUsageScenario());
        snippet.setContentMarkdown(version.getContentMarkdown());
        snippet.setCodeContent(version.getCodeContent());
        snippet.setCoverImageUrl(version.getCoverImageUrl());
        snippet.setTags(Stream.of(version.getTagsSnapshot().split(","))
                .map(String::trim)
                .filter(tag -> !tag.isBlank())
                .toList());
    }

    private boolean matchesSearch(Snippet snippet, String q) {
        if (q == null || q.isBlank()) {
            return true;
        }
        String source = String.join(
                " ",
                snippet.getTitle(),
                snippet.getLanguage(),
                snippet.getDescription(),
                snippet.getExcerpt() == null ? "" : snippet.getExcerpt(),
                snippet.getUsageScenario(),
                snippet.getContentMarkdown() == null ? "" : snippet.getContentMarkdown(),
                snippet.getCodeContent(),
                String.join(" ", snippet.getTags())).toLowerCase();
        return source.contains(q.trim().toLowerCase());
    }

    private boolean matchesLanguage(Snippet snippet, String language) {
        return language == null || language.isBlank() || language.equalsIgnoreCase("All")
                || snippet.getLanguage().equalsIgnoreCase(language);
    }

    private boolean matchesVisibility(Snippet snippet, String visibility) {
        return visibility == null || visibility.isBlank() || visibility.equalsIgnoreCase("All")
                || snippet.getVisibility().name().equalsIgnoreCase(visibility);
    }

    private void createVersion(Snippet snippet) {
        SnippetVersion version = new SnippetVersion();
        version.setSnippet(snippet);
        int nextVersionNumber = snippetVersionRepository.findFirstBySnippetIdOrderByVersionNumberDesc(snippet.getId())
                .map(SnippetVersion::getVersionNumber)
                .orElse(0) + 1;
        version.setVersionNumber(nextVersionNumber);
        version.setTitle(snippet.getTitle());
        version.setLanguage(snippet.getLanguage());
        version.setTechCategory(snippet.getTechCategory());
        version.setVisibility(snippet.getVisibility());
        version.setDifficulty(snippet.getDifficulty());
        version.setDescription(snippet.getDescription());
        version.setExcerpt(snippet.getExcerpt());
        version.setUsageScenario(snippet.getUsageScenario());
        version.setContentMarkdown(snippet.getContentMarkdown());
        version.setCodeContent(snippet.getCodeContent());
        version.setCoverImageUrl(snippet.getCoverImageUrl());
        version.setTagsSnapshot(String.join(",", snippet.getTags()));
        version.setCreatedAt(snippet.getUpdatedAt());
        snippetVersionRepository.save(version);
    }

    private SnippetVersionResponse toVersionResponse(SnippetVersion version) {
        return new SnippetVersionResponse(
                version.getId(),
                version.getVersionNumber(),
                version.getTitle(),
                version.getLanguage(),
                version.getTechCategory(),
                version.getVisibility().name(),
                version.getDifficulty().name(),
                version.getDescription(),
                version.getExcerpt(),
                version.getUsageScenario(),
                version.getContentMarkdown(),
                version.getCodeContent(),
                version.getCoverImageUrl(),
                Stream.of(version.getTagsSnapshot().split(","))
                        .map(String::trim)
                        .filter(tag -> !tag.isBlank())
                        .toList(),
                version.getCreatedAt());
    }

    private String resolveExcerpt(String excerpt, String description, String usageScenario) {
        if (excerpt != null && !excerpt.isBlank()) {
            return excerpt.trim();
        }
        String fallback = description.length() > 180
                ? description.substring(0, 180).trim()
                : String.format("%s %s", description, usageScenario).trim();
        return fallback.length() > 220 ? fallback.substring(0, 220).trim() : fallback;
    }

    private String resolveContentMarkdown(String contentMarkdown, String description, String usageScenario) {
        if (contentMarkdown != null && !contentMarkdown.isBlank()) {
            return contentMarkdown.trim();
        }
        return String.format(
                "## 片段说明%n%s%n%n## 适用场景%n%s%n%n## 实施建议%n先理解上下文，再把下方代码裁剪成你项目里的可维护实现。",
                description,
                usageScenario);
    }

    private String normalizeOptional(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return value.trim();
    }
}
