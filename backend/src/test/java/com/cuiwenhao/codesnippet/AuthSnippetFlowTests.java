package com.cuiwenhao.codesnippet;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class AuthSnippetFlowTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void shouldLoginReadDashboardAndCreateSnippet() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();

        mockMvc.perform(get("/api/v1/dashboard/summary")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSnippets").isNumber());

        mockMvc.perform(post("/api/v1/snippets")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.ofEntries(
                                Map.entry("title", "Integration Test Snippet"),
                                Map.entry("language", "Java"),
                                Map.entry("techCategory", "Backend"),
                                Map.entry("visibility", "DRAFT"),
                                Map.entry("difficulty", "INTERMEDIATE"),
                                Map.entry("description", "Created from integration test."),
                                Map.entry("excerpt", "Short excerpt from integration test."),
                                Map.entry("usageScenario", "Validation of create flow."),
                                Map.entry("contentMarkdown", "## Integration Test\nThis body verifies the rich detail field."),
                                Map.entry("codeContent", "System.out.println(\"integration\");"),
                                Map.entry("coverImageUrl", "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80"),
                                Map.entry("tags", new String[]{"test", "integration"})))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Integration Test Snippet"))
                .andExpect(jsonPath("$.excerpt").value("Short excerpt from integration test."))
                .andExpect(jsonPath("$.contentMarkdown").isString());
    }

    @Test
    void shouldUpdateProfileAndReadVersions() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();

        mockMvc.perform(put("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "displayName", "Updated Demo User",
                                "organization", "CodeSnippet Studio",
                                "location", "Shanghai",
                                "bio", "Maintains reusable full-stack snippets."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.displayName").value("Updated Demo User"))
                .andExpect(jsonPath("$.organization").value("CodeSnippet Studio"));

        mockMvc.perform(get("/api/v1/snippets/2/versions")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].versionNumber").isNumber());
    }

    @Test
    void shouldRestoreVersionAndDeleteSnippet() throws Exception {
        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();

        MvcResult createdResult = mockMvc.perform(post("/api/v1/snippets")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rollback Target",
                                "language", "Java",
                                "techCategory", "Backend",
                                "visibility", "DRAFT",
                                "difficulty", "INTERMEDIATE",
                                "description", "Version one.",
                                "usageScenario", "Rollback validation.",
                                "codeContent", "System.out.println(\"v1\");",
                                "tags", new String[]{"rollback", "test"}))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").isNumber())
                .andReturn();

        Long snippetId = objectMapper.readTree(createdResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/v1/snippets/{id}", snippetId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rollback Target",
                                "language", "Java",
                                "techCategory", "Backend",
                                "visibility", "DRAFT",
                                "difficulty", "ADVANCED",
                                "description", "Version two.",
                                "usageScenario", "Rollback validation.",
                                "codeContent", "System.out.println(\"v2\");",
                                "tags", new String[]{"rollback", "updated"}))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Version two."));

        MvcResult versionsResult = mockMvc.perform(get("/api/v1/snippets/{id}/versions", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(greaterThanOrEqualTo(2)))
                .andReturn();

        JsonNode versionsJson = objectMapper.readTree(versionsResult.getResponse().getContentAsString());
        long firstVersionId = versionsJson.get(versionsJson.size() - 1).get("id").asLong();
        long newestVersionId = versionsJson.get(0).get("id").asLong();

        mockMvc.perform(post("/api/v1/snippets/{id}/versions/{versionId}/restore", snippetId, firstVersionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.description").value("Version one."))
                .andExpect(jsonPath("$.difficulty").value("INTERMEDIATE"));

        mockMvc.perform(delete("/api/v1/snippets/{id}/versions/{versionId}", snippetId, newestVersionId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/snippets/{id}/versions", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(org.hamcrest.Matchers.hasItem((int) newestVersionId))));

        mockMvc.perform(put("/api/v1/snippets/{id}", snippetId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Rollback Target Published",
                                "language", "Java",
                                "techCategory", "Backend",
                                "visibility", "PUBLIC",
                                "difficulty", "ADVANCED",
                                "description", "Version three.",
                                "usageScenario", "Rollback validation.",
                                "codeContent", "System.out.println(\"v3\");",
                                "tags", new String[]{"rollback", "published"}))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.visibility").value("PUBLIC"))
                .andExpect(jsonPath("$.description").value("Version three."));

        mockMvc.perform(delete("/api/v1/snippets/{id}", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/snippets")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", not(org.hamcrest.Matchers.hasItem(snippetId.intValue()))));
    }

    @Test
    void shouldBrowseExploreAndToggleFavoriteStar() throws Exception {
        MvcResult publicExplore = mockMvc.perform(get("/api/v1/explore/snippets")
                        .param("q", "react")
                        .param("sort", "popular"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].authorDisplayName").isString())
                .andExpect(jsonPath("$.page").value(1))
                .andExpect(jsonPath("$.size").value(5))
                .andReturn();

        JsonNode publicSnippets = objectMapper.readTree(publicExplore.getResponse().getContentAsString());
        long snippetId = publicSnippets.get("content").get(0).get("id").asLong();

        MvcResult loginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode loginJson = objectMapper.readTree(loginResult.getResponse().getContentAsString());
        String token = loginJson.get("token").asText();

        mockMvc.perform(post("/api/v1/explore/snippets/{id}/favorite", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(get("/api/v1/explore/snippets")
                        .header("Authorization", "Bearer " + token)
                        .param("q", "react"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].starred").value(false));

        mockMvc.perform(get("/api/v1/explore/snippets/{id}", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(snippetId))
                .andExpect(jsonPath("$.codeContent").isString())
                .andExpect(jsonPath("$.excerpt").isString())
                .andExpect(jsonPath("$.contentMarkdown").isString())
                .andExpect(jsonPath("$.viewCount").isNumber());

        mockMvc.perform(post("/api/v1/explore/snippets/{id}/star", snippetId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(get("/api/v1/explore/favorites")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].favorited").value(true));

        mockMvc.perform(get("/api/v1/explore/history")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].keyword").value("react"));

        mockMvc.perform(get("/api/v1/explore/meta"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.popularTags").isArray())
                .andExpect(jsonPath("$.hotKeywords").isArray());
    }

    @Test
    void shouldCommentReportAndReviewInCommunityFlow() throws Exception {
        MvcResult userLoginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        String userToken = objectMapper.readTree(userLoginResult.getResponse().getContentAsString()).get("token").asText();

        MvcResult publicExplore = mockMvc.perform(get("/api/v1/explore/snippets")
                        .param("sort", "popular"))
                .andExpect(status().isOk())
                .andReturn();

        long snippetId = objectMapper.readTree(publicExplore.getResponse().getContentAsString())
                .get("content")
                .get(0)
                .get("id")
                .asLong();

        mockMvc.perform(post("/api/v1/community/snippets/{id}/comments", snippetId)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("content", "Integration community comment."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content").value("Integration community comment."));

        mockMvc.perform(get("/api/v1/community/snippets/{id}/comments", snippetId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].content").isString());

        MvcResult createdReport = mockMvc.perform(post("/api/v1/community/snippets/{id}/reports", snippetId)
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("reason", "Potential issue in the snippet description."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();

        long reportId = objectMapper.readTree(createdReport.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(get("/api/v1/community/leaderboard"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.topSnippets").isArray())
                .andExpect(jsonPath("$.topAuthors").isArray());

        mockMvc.perform(get("/api/v1/community/feed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.recentComments").isArray())
                .andExpect(jsonPath("$.activeDiscussions").isArray());

        MvcResult adminLoginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(adminLoginResult.getResponse().getContentAsString()).get("token").asText();

        mockMvc.perform(get("/api/v1/community/reports")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].status").value("PENDING"))
                .andExpect(jsonPath("$[0].snippetLanguage").isString())
                .andExpect(jsonPath("$[0].reporterEmail").isString());

        mockMvc.perform(put("/api/v1/community/reports/{id}", reportId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "status", "RESOLVED",
                                "reviewNote", "Reviewed and accepted for follow-up."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("RESOLVED"))
                .andExpect(jsonPath("$.reviewerDisplayName").isString());
    }

    @Test
    void shouldReplyToCommentAndManageAnnouncements() throws Exception {
        MvcResult userLoginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "user@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        String userToken = objectMapper.readTree(userLoginResult.getResponse().getContentAsString()).get("token").asText();

        MvcResult commentsResult = mockMvc.perform(get("/api/v1/community/snippets/1/comments")
                        .header("Authorization", "Bearer " + userToken))
                .andExpect(status().isOk())
                .andReturn();

        long parentCommentId = objectMapper.readTree(commentsResult.getResponse().getContentAsString()).get(0).get("id").asLong();

        mockMvc.perform(post("/api/v1/community/snippets/1/comments")
                        .header("Authorization", "Bearer " + userToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "parentCommentId", parentCommentId,
                                "content", "Reply from integration test."))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.parentCommentId").value(parentCommentId));

        MvcResult adminLoginResult = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@codesnippet.dev",
                                "password", "123456"))))
                .andExpect(status().isOk())
                .andReturn();

        String adminToken = objectMapper.readTree(adminLoginResult.getResponse().getContentAsString()).get("token").asText();

        MvcResult announcementCreateResult = mockMvc.perform(post("/api/v1/community/admin/announcements")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Integration Announcement",
                                "content", "Announcement created during integration testing.",
                                "level", "INFO"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Integration Announcement"))
                .andExpect(jsonPath("$.active").value(true))
                .andReturn();

        long announcementId = objectMapper.readTree(announcementCreateResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(put("/api/v1/community/admin/announcements/{id}", announcementId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "title", "Integration Announcement Updated",
                                "content", "Updated during integration testing.",
                                "level", "WARNING"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Integration Announcement Updated"))
                .andExpect(jsonPath("$.active").value(true));

        mockMvc.perform(put("/api/v1/community/admin/announcements/{id}/revoke", announcementId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.active").value(false))
                .andExpect(jsonPath("$.revokedAt").isNotEmpty());

        mockMvc.perform(get("/api/v1/community/announcements"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[?(@.id==" + announcementId + ")]").isEmpty());

        mockMvc.perform(get("/api/v1/community/admin/announcements")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].active").exists());

        mockMvc.perform(get("/api/v1/community/admin/overview")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalUsers").isNumber())
                .andExpect(jsonPath("$.totalReports").isNumber())
                .andExpect(jsonPath("$.resolvedReports").isNumber())
                .andExpect(jsonPath("$.rejectedReports").isNumber())
                .andExpect(jsonPath("$.activeAnnouncements").isNumber());
    }
}
