package com.cuiwenhao.codesnippet.community;

import com.cuiwenhao.codesnippet.security.AuthenticatedUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/v1/community")
public class CommunityController {

    private final CommunityService communityService;

    public CommunityController(CommunityService communityService) {
        this.communityService = communityService;
    }

    @GetMapping("/snippets/{id}/comments")
    public List<CommentResponse> comments(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable Long id) {
        return communityService.listComments(id, user == null ? null : user.userId());
    }

    @PostMapping("/snippets/{id}/comments")
    public CommentResponse addComment(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @Valid @RequestBody CommentRequest request) {
        return communityService.addComment(requireUser(user).userId(), id, request);
    }

    @PostMapping("/snippets/{id}/reports")
    public ReportResponse createReport(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @Valid @RequestBody ReportRequest request) {
        return communityService.createReport(requireUser(user).userId(), id, request);
    }

    @GetMapping("/leaderboard")
    public CommunityLeaderboardResponse leaderboard(@AuthenticationPrincipal AuthenticatedUser user) {
        return communityService.leaderboard(user == null ? null : user.userId());
    }

    @GetMapping("/announcements")
    public List<AnnouncementResponse> announcements() {
        return communityService.listAnnouncements();
    }

    @GetMapping("/feed")
    public CommunityFeedResponse feed(@AuthenticationPrincipal AuthenticatedUser user) {
        return communityService.feed(user == null ? null : user.userId());
    }

    @GetMapping("/reports")
    public List<ReportResponse> reports(
            @AuthenticationPrincipal AuthenticatedUser user,
            @RequestParam(defaultValue = "PENDING") String status) {
        AuthenticatedUser current = requireUser(user);
        return communityService.listReports(current.role(), status);
    }

    @PutMapping("/reports/{id}")
    public ReportResponse reviewReport(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @Valid @RequestBody ReviewReportRequest request) {
        AuthenticatedUser current = requireUser(user);
        return communityService.reviewReport(current.role(), current.userId(), id, request);
    }

    @GetMapping("/admin/overview")
    public AdminOverviewResponse adminOverview(@AuthenticationPrincipal AuthenticatedUser user) {
        AuthenticatedUser current = requireUser(user);
        return communityService.adminOverview(current.role());
    }

    @PostMapping("/admin/announcements")
    public AnnouncementResponse createAnnouncement(
            @AuthenticationPrincipal AuthenticatedUser user,
            @Valid @RequestBody AnnouncementRequest request) {
        AuthenticatedUser current = requireUser(user);
        return communityService.createAnnouncement(current.role(), current.userId(), request);
    }

    @GetMapping("/admin/announcements")
    public List<AnnouncementResponse> adminAnnouncements(@AuthenticationPrincipal AuthenticatedUser user) {
        AuthenticatedUser current = requireUser(user);
        return communityService.listAdminAnnouncements(current.role());
    }

    @PutMapping("/admin/announcements/{id}")
    public AnnouncementResponse updateAnnouncement(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id,
            @Valid @RequestBody AnnouncementRequest request) {
        AuthenticatedUser current = requireUser(user);
        return communityService.updateAnnouncement(current.role(), id, request);
    }

    @PutMapping("/admin/announcements/{id}/revoke")
    public AnnouncementResponse revokeAnnouncement(
            @AuthenticationPrincipal AuthenticatedUser user,
            @PathVariable Long id) {
        AuthenticatedUser current = requireUser(user);
        return communityService.revokeAnnouncement(current.role(), id);
    }

    private AuthenticatedUser requireUser(AuthenticatedUser user) {
        if (user == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required");
        }
        return user;
    }
}
