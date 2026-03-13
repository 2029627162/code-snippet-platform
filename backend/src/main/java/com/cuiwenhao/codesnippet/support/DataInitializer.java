package com.cuiwenhao.codesnippet.support;

import com.cuiwenhao.codesnippet.community.Announcement;
import com.cuiwenhao.codesnippet.community.AnnouncementRepository;
import com.cuiwenhao.codesnippet.community.SnippetComment;
import com.cuiwenhao.codesnippet.community.SnippetCommentRepository;
import com.cuiwenhao.codesnippet.snippet.Snippet;
import com.cuiwenhao.codesnippet.snippet.SnippetDifficulty;
import com.cuiwenhao.codesnippet.snippet.SnippetRepository;
import com.cuiwenhao.codesnippet.snippet.SnippetVersion;
import com.cuiwenhao.codesnippet.snippet.SnippetVersionRepository;
import com.cuiwenhao.codesnippet.snippet.SnippetVisibility;
import com.cuiwenhao.codesnippet.user.UserAccount;
import com.cuiwenhao.codesnippet.user.UserRepository;
import com.cuiwenhao.codesnippet.user.UserRole;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final SnippetRepository snippetRepository;
    private final SnippetVersionRepository snippetVersionRepository;
    private final SnippetCommentRepository snippetCommentRepository;
    private final AnnouncementRepository announcementRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            SnippetRepository snippetRepository,
            SnippetVersionRepository snippetVersionRepository,
            SnippetCommentRepository snippetCommentRepository,
            AnnouncementRepository announcementRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.snippetRepository = snippetRepository;
        this.snippetVersionRepository = snippetVersionRepository;
        this.snippetCommentRepository = snippetCommentRepository;
        this.announcementRepository = announcementRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        UserAccount admin = createUser("admin@codesnippet.dev", "Admin Operator", UserRole.ADMIN);
        UserAccount demo = createUser("user@codesnippet.dev", "Demo User", UserRole.USER);

        Snippet jwtFilter = createSnippet(admin, "Spring Security JWT Filter", "Java", "Backend", SnippetVisibility.PUBLIC, SnippetDifficulty.ADVANCED,
                "JWT authentication filter template.", "Backend auth", List.of("security", "jwt", "spring-boot"),
                "public class JwtAuthenticationFilter extends OncePerRequestFilter { }", 32);
        Snippet deferredSearch = createSnippet(demo, "React Deferred Search Input", "TypeScript", "Frontend", SnippetVisibility.PUBLIC, SnippetDifficulty.INTERMEDIATE,
                "Deferred search input pattern for React.", "Search UI", List.of("react", "search", "ux"),
                "const deferredQuery = useDeferredValue(search);", 24);
        createSnippet(demo, "MyBatis Pagination Query", "Java", "Database", SnippetVisibility.DRAFT, SnippetDifficulty.INTERMEDIATE,
                "Reusable paging query template.", "Data list", List.of("mybatis", "mysql", "pagination"),
                "SELECT * FROM snippet LIMIT #{offset}, #{size}", 13);
        createSnippet(demo, "Redis Hot Search Cache", "Python", "Cache", SnippetVisibility.DRAFT, SnippetDifficulty.BEGINNER,
                "Draft for ranking hot search keywords.", "Cache strategy", List.of("redis", "cache", "ranking"),
                "redis.zincrby('hot_search', 1, keyword)", 5);

        SnippetComment firstComment = createComment(jwtFilter, demo, null, "This filter structure is a good starting point for Spring Boot auth flows.");
        createComment(jwtFilter, admin, firstComment, "Agree. It also works well as a baseline for token refresh integration.");
        createComment(deferredSearch, admin, null, "Useful pattern for avoiding expensive filtering on every keystroke.");
        createAnnouncement(admin, "Platform Update Window", "Moderation and community tools have been enabled for the graduation project demo.", "INFO");
        createAnnouncement(admin, "Review Policy", "Public snippets can now be reported and reviewed from the admin console.", "WARNING");
    }

    private UserAccount createUser(String email, String displayName, UserRole role) {
        UserAccount user = new UserAccount();
        user.setEmail(email);
        user.setDisplayName(displayName);
        user.setOrganization("CodeSnippet Lab");
        user.setLocation("Shanghai");
        user.setBio(role == UserRole.ADMIN ? "Maintains the platform and reviews shared snippets." : "Builds and iterates reusable code snippets.");
        user.setPasswordHash(passwordEncoder.encode("123456"));
        user.setRole(role);
        return userRepository.save(user);
    }

    private Snippet createSnippet(
            UserAccount author,
            String title,
            String language,
            String techCategory,
            SnippetVisibility visibility,
            SnippetDifficulty difficulty,
            String description,
            String usageScenario,
            List<String> tags,
            String codeContent,
            int stars) {
        Snippet snippet = new Snippet();
        snippet.setAuthor(author);
        snippet.setTitle(title);
        snippet.setLanguage(language);
        snippet.setTechCategory(techCategory);
        snippet.setVisibility(visibility);
        snippet.setDifficulty(difficulty);
        snippet.setDescription(description);
        snippet.setExcerpt(description);
        snippet.setUsageScenario(usageScenario);
        snippet.setContentMarkdown(String.format(
                "## 片段说明%n%s%n%n## 适用场景%n%s%n%n## 代码接入建议%n结合下方代码片段按业务边界做裁剪和封装。",
                description,
                usageScenario));
        snippet.setTags(tags);
        snippet.setCodeContent(codeContent);
        snippet.setStarCount(stars);
        snippet.setViewCount(stars * 18 + 36);
        Snippet saved = snippetRepository.save(snippet);
        SnippetVersion version = new SnippetVersion();
        version.setSnippet(saved);
        version.setVersionNumber(1);
        version.setTitle(saved.getTitle());
        version.setLanguage(saved.getLanguage());
        version.setTechCategory(saved.getTechCategory());
        version.setVisibility(saved.getVisibility());
        version.setDifficulty(saved.getDifficulty());
        version.setDescription(saved.getDescription());
        version.setExcerpt(saved.getExcerpt());
        version.setUsageScenario(saved.getUsageScenario());
        version.setContentMarkdown(saved.getContentMarkdown());
        version.setCodeContent(saved.getCodeContent());
        version.setCoverImageUrl(saved.getCoverImageUrl());
        version.setTagsSnapshot(String.join(",", saved.getTags()));
        version.setCreatedAt(saved.getUpdatedAt());
        snippetVersionRepository.save(version);
        return saved;
    }

    private SnippetComment createComment(Snippet snippet, UserAccount author, SnippetComment parentComment, String content) {
        SnippetComment comment = new SnippetComment();
        comment.setSnippet(snippet);
        comment.setAuthor(author);
        comment.setParentComment(parentComment);
        comment.setContent(content);
        return snippetCommentRepository.save(comment);
    }

    private void createAnnouncement(UserAccount author, String title, String content, String level) {
        Announcement announcement = new Announcement();
        announcement.setAuthor(author);
        announcement.setTitle(title);
        announcement.setContent(content);
        announcement.setLevel(level);
        announcementRepository.save(announcement);
    }
}
