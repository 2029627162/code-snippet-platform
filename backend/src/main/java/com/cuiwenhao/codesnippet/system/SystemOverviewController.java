package com.cuiwenhao.codesnippet.system;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/system")
public class SystemOverviewController {

    @GetMapping("/overview")
    public SystemOverviewResponse overview() {
        List<ModuleSummary> modules = List.of(
                new ModuleSummary("用户与权限管理", "complete", "已实现注册、登录、JWT、个人资料维护与角色区分。"),
                new ModuleSummary("代码片段管理", "complete", "已实现片段新增、编辑、删除、详情、版本记录与版本恢复。"),
                new ModuleSummary("检索与个人知识库", "complete", "已实现公共广场、多条件筛选、热门标签、收藏与搜索历史。"),
                new ModuleSummary("社区互动", "complete", "已实现点赞、收藏、评论、回复、排行榜与举报入口。"),
                new ModuleSummary("后台管理与公告", "in_progress", "已实现举报审核、公告发布、统计看板，后续补充更完整的角色与审计能力。"));

        return new SystemOverviewResponse(
                "开发者代码片段管理与智能检索平台",
                "阶段四：互动、后台与演示收尾",
                "JetBrains Mono + IBM Plex Sans / HUD Console",
                modules);
    }
}
