package com.cuiwenhao.codesnippet.community;

import com.cuiwenhao.codesnippet.explore.SnippetFavoriteRepository;
import com.cuiwenhao.codesnippet.explore.SnippetStarRepository;
import com.cuiwenhao.codesnippet.snippet.Snippet;
import com.cuiwenhao.codesnippet.snippet.SnippetRepository;
import com.cuiwenhao.codesnippet.snippet.SnippetResponse;
import com.cuiwenhao.codesnippet.snippet.SnippetResponseFactory;
import com.cuiwenhao.codesnippet.snippet.SnippetVisibility;
import com.cuiwenhao.codesnippet.user.UserAccount;
import com.cuiwenhao.codesnippet.user.UserRepository;
import com.cuiwenhao.codesnippet.user.UserRole;
import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CommunityService {

    private final SnippetRepository snippetRepository;
    private final SnippetCommentRepository snippetCommentRepository;
    private final SnippetReportRepository snippetReportRepository;
    private final AnnouncementRepository announcementRepository;
    private final UserRepository userRepository;
    private final SnippetResponseFactory snippetResponseFactory;
    private final SnippetFavoriteRepository snippetFavoriteRepository;
    private final SnippetStarRepository snippetStarRepository;

    public CommunityService(
            SnippetRepository snippetRepository,
            SnippetCommentRepository snippetCommentRepository,
            SnippetReportRepository snippetReportRepository,
            AnnouncementRepository announcementRepository,
            UserRepository userRepository,
            SnippetResponseFactory snippetResponseFactory,
            SnippetFavoriteRepository snippetFavoriteRepository,
            SnippetStarRepository snippetStarRepository) {
        this.snippetRepository = snippetRepository;
        this.snippetCommentRepository = snippetCommentRepository;
        this.snippetReportRepository = snippetReportRepository;
        this.announcementRepository = announcementRepository;
        this.userRepository = userRepository;
        this.snippetResponseFactory = snippetResponseFactory;
        this.snippetFavoriteRepository = snippetFavoriteRepository;
        this.snippetStarRepository = snippetStarRepository;
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> listComments(Long snippetId, Long currentUserId) {
        Snippet snippet = getPublicSnippet(snippetId);
        return snippetCommentRepository.findAllBySnippetIdOrderByCreatedAtDesc(snippet.getId()).stream()
                .map(comment -> new CommentResponse(
                        comment.getId(),
                        snippet.getId(),
                        comment.getParentComment() == null ? null : comment.getParentComment().getId(),
                        comment.getAuthor().getDisplayName(),
                        comment.getAuthor().getRole().name(),
                        comment.getContent(),
                        comment.getCreatedAt(),
                        currentUserId != null && currentUserId.equals(comment.getAuthor().getId())))
                .toList();
    }

    @Transactional
    public CommentResponse addComment(Long userId, Long snippetId, CommentRequest request) {
        UserAccount user = getUser(userId);
        Snippet snippet = getPublicSnippet(snippetId);

        SnippetComment comment = new SnippetComment();
        comment.setSnippet(snippet);
        comment.setAuthor(user);
        if (request.parentCommentId() != null) {
            SnippetComment parentComment = snippetCommentRepository.findById(request.parentCommentId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Parent comment not found"));
            if (!parentComment.getSnippet().getId().equals(snippetId)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Parent comment does not belong to snippet");
            }
            comment.setParentComment(parentComment);
        }
        comment.setContent(request.content().trim());
        SnippetComment saved = snippetCommentRepository.save(comment);

        return new CommentResponse(
                saved.getId(),
                snippet.getId(),
                saved.getParentComment() == null ? null : saved.getParentComment().getId(),
                user.getDisplayName(),
                user.getRole().name(),
                saved.getContent(),
                saved.getCreatedAt(),
                true);
    }

    @Transactional
    public ReportResponse createReport(Long userId, Long snippetId, ReportRequest request) {
        UserAccount user = getUser(userId);
        Snippet snippet = getPublicSnippet(snippetId);

        SnippetReport report = new SnippetReport();
        report.setSnippet(snippet);
        report.setReporter(user);
        report.setReason(request.reason().trim());
        SnippetReport saved = snippetReportRepository.save(report);
        return toReportResponse(saved);
    }

    @Transactional(readOnly = true)
    public CommunityLeaderboardResponse leaderboard(Long currentUserId) {
        List<Snippet> publicSnippets = snippetRepository.findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility.PUBLIC);
        List<SnippetResponse> topSnippets = publicSnippets.stream()
                .sorted(Comparator.comparingInt(Snippet::getStarCount)
                        .reversed()
                        .thenComparing(Snippet::getUpdatedAt, Comparator.reverseOrder()))
                .limit(5)
                .map(snippet -> snippetResponseFactory.toResponse(snippet, currentUserId))
                .toList();

        List<AuthorLeaderboardItem> topAuthors = publicSnippets.stream()
                .collect(Collectors.groupingBy(snippet -> snippet.getAuthor().getDisplayName()))
                .entrySet()
                .stream()
                .map(entry -> {
                    long publicCount = entry.getValue().size();
                    int totalStars = entry.getValue().stream().mapToInt(Snippet::getStarCount).sum();
                    return new AuthorLeaderboardItem(entry.getKey(), publicCount, totalStars);
                })
                .sorted(Comparator.comparingInt(AuthorLeaderboardItem::totalStars)
                        .reversed()
                        .thenComparingLong(AuthorLeaderboardItem::publicSnippetCount).reversed())
                .limit(5)
                .toList();

        return new CommunityLeaderboardResponse(topSnippets, topAuthors);
    }

    @Transactional(readOnly = true)
    public List<AnnouncementResponse> listAnnouncements() {
        return announcementRepository.findTop5ByActiveTrueOrderByCreatedAtDesc().stream()
                .map(this::toAnnouncementResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AnnouncementResponse> listAdminAnnouncements(UserRole role) {
        requireAdmin(role);
        return announcementRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .map(this::toAnnouncementResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CommunityFeedResponse feed(Long currentUserId) {
        Map<Long, Snippet> publicSnippetMap = snippetRepository.findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility.PUBLIC).stream()
                .collect(Collectors.toMap(Snippet::getId, snippet -> snippet));

        List<CommunityFeedCommentItem> recentComments = snippetCommentRepository.findTop12ByOrderByCreatedAtDesc().stream()
                .filter(comment -> publicSnippetMap.containsKey(comment.getSnippet().getId()))
                .map(comment -> {
                    Snippet snippet = publicSnippetMap.get(comment.getSnippet().getId());
                    return new CommunityFeedCommentItem(
                            comment.getId(),
                            snippet.getId(),
                            comment.getParentComment() == null ? null : comment.getParentComment().getId(),
                            snippet.getTitle(),
                            snippet.getLanguage(),
                            snippet.getAuthor().getDisplayName(),
                            comment.getAuthor().getDisplayName(),
                            comment.getAuthor().getRole().name(),
                            comment.getContent(),
                            comment.getCreatedAt());
                })
                .toList();

        Map<Long, Long> commentCountBySnippetId = recentComments.stream()
                .collect(Collectors.groupingBy(CommunityFeedCommentItem::snippetId, Collectors.counting()));

        List<SnippetResponse> activeDiscussions = publicSnippetMap.values().stream()
                .sorted(Comparator.<Snippet, Long>comparing(snippet -> commentCountBySnippetId.getOrDefault(snippet.getId(), 0L))
                        .reversed()
                        .thenComparing(Snippet::getStarCount, Comparator.reverseOrder())
                        .thenComparing(Snippet::getUpdatedAt, Comparator.reverseOrder()))
                .filter(snippet -> commentCountBySnippetId.getOrDefault(snippet.getId(), 0L) > 0)
                .limit(4)
                .map(snippet -> snippetResponseFactory.toResponse(snippet, currentUserId))
                .toList();

        return new CommunityFeedResponse(recentComments, activeDiscussions);
    }

    @Transactional
    public AnnouncementResponse createAnnouncement(UserRole role, Long userId, AnnouncementRequest request) {
        requireAdmin(role);
        Announcement announcement = new Announcement();
        announcement.setTitle(request.title().trim());
        announcement.setContent(request.content().trim());
        announcement.setLevel(request.level().trim().toUpperCase());
        announcement.setAuthor(getUser(userId));
        Announcement saved = announcementRepository.save(announcement);
        return toAnnouncementResponse(saved);
    }

    @Transactional
    public AnnouncementResponse updateAnnouncement(UserRole role, Long announcementId, AnnouncementRequest request) {
        requireAdmin(role);
        Announcement announcement = announcementRepository.findById(announcementId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));
        announcement.setTitle(request.title().trim());
        announcement.setContent(request.content().trim());
        announcement.setLevel(request.level().trim().toUpperCase());
        announcement.setActive(true);
        announcement.setRevokedAt(null);
        announcement.setUpdatedAt(Instant.now());
        return toAnnouncementResponse(announcementRepository.save(announcement));
    }

    @Transactional
    public AnnouncementResponse revokeAnnouncement(UserRole role, Long announcementId) {
        requireAdmin(role);
        Announcement announcement = announcementRepository.findById(announcementId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Announcement not found"));
        announcement.setActive(false);
        announcement.setRevokedAt(Instant.now());
        announcement.setUpdatedAt(Instant.now());
        return toAnnouncementResponse(announcementRepository.save(announcement));
    }

    @Transactional(readOnly = true)
    public AdminOverviewResponse adminOverview(UserRole role) {
        requireAdmin(role);
        return new AdminOverviewResponse(
                userRepository.count(),
                snippetRepository.findAllByVisibilityOrderByUpdatedAtDesc(SnippetVisibility.PUBLIC).size(),
                snippetReportRepository.count(),
                snippetReportRepository.countByStatus(ReportStatus.PENDING),
                snippetReportRepository.countByStatus(ReportStatus.RESOLVED),
                snippetReportRepository.countByStatus(ReportStatus.REJECTED),
                snippetCommentRepository.countBy(),
                snippetFavoriteRepository.countBy(),
                snippetStarRepository.countBy(),
                announcementRepository.countByActiveTrue());
    }

    @Transactional(readOnly = true)
    public List<ReportResponse> listReports(UserRole role, String status) {
        requireAdmin(role);
        List<SnippetReport> reports = status == null || status.isBlank() || status.equalsIgnoreCase("ALL")
                ? snippetReportRepository.findAllByOrderByCreatedAtDesc()
                : snippetReportRepository.findAllByStatusOrderByCreatedAtDesc(ReportStatus.valueOf(status.toUpperCase()));
        return reports.stream().map(this::toReportResponse).toList();
    }

    @Transactional
    public ReportResponse reviewReport(UserRole role, Long reviewerId, Long reportId, ReviewReportRequest request) {
        requireAdmin(role);
        SnippetReport report = snippetReportRepository.findById(reportId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Report not found"));
        UserAccount reviewer = getUser(reviewerId);
        report.setStatus(request.status());
        report.setReviewNote(request.reviewNote() == null ? "" : request.reviewNote().trim());
        report.setReviewer(reviewer);
        report.setReviewedAt(Instant.now());
        return toReportResponse(snippetReportRepository.save(report));
    }

    private void requireAdmin(UserRole role) {
        if (role != UserRole.ADMIN) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Admin access required");
        }
    }

    private Snippet getPublicSnippet(Long snippetId) {
        Snippet snippet = snippetRepository.findById(snippetId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Snippet not found"));
        if (snippet.getVisibility() != SnippetVisibility.PUBLIC) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Snippet is not public");
        }
        return snippet;
    }

    private UserAccount getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
    }

    private ReportResponse toReportResponse(SnippetReport report) {
        return new ReportResponse(
                report.getId(),
                report.getSnippet().getId(),
                report.getSnippet().getTitle(),
                report.getSnippet().getLanguage(),
                report.getSnippet().getTechCategory(),
                report.getSnippet().getVisibility().name(),
                report.getSnippet().getExcerpt(),
                report.getSnippet().getAuthor().getDisplayName(),
                report.getReporter().getDisplayName(),
                report.getReporter().getEmail(),
                report.getReason(),
                report.getStatus().name(),
                report.getReviewNote(),
                report.getReviewer() == null ? "" : report.getReviewer().getDisplayName(),
                report.getCreatedAt(),
                report.getReviewedAt());
    }

    private AnnouncementResponse toAnnouncementResponse(Announcement announcement) {
        return new AnnouncementResponse(
                announcement.getId(),
                announcement.getTitle(),
                announcement.getContent(),
                announcement.getLevel(),
                announcement.getAuthor().getDisplayName(),
                announcement.isActive(),
                announcement.getCreatedAt(),
                announcement.getUpdatedAt(),
                announcement.getRevokedAt());
    }

}
