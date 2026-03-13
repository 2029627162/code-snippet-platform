# 接口说明

默认后端地址：`http://127.0.0.1:8080`

## 认证规则

- 需要登录的接口请在请求头中携带：`Authorization: Bearer <token>`
- 管理员接口需要当前用户角色为 `ADMIN`
- Spring Security 当前放行了 `/api/v1/system/**`、`/api/v1/explore/**`、`/api/v1/community/**`，但评论发布、举报、审核、公告发布等操作仍会在业务层校验登录态和角色

## 认证与用户

- `POST /api/v1/auth/register`
  - 用途：注册普通用户
- `POST /api/v1/auth/login`
  - 用途：登录并获取 JWT
- `GET /api/v1/auth/me`
  - 用途：获取当前登录用户资料
- `PUT /api/v1/auth/me`
  - 用途：更新昵称、组织、地区、简介等资料

## 系统概览

- `GET /api/v1/system/overview`
  - 用途：获取系统名称、当前阶段、设计语言和模块完成状态

## 仪表盘

- `GET /api/v1/dashboard/summary`
  - 用途：获取当前用户的个人统计摘要

## 代码片段管理

- `GET /api/v1/snippets`
  - 用途：查询当前用户的代码片段列表
- `GET /api/v1/snippets/{id}`
  - 用途：查询片段详情
- `GET /api/v1/snippets/{id}/versions`
  - 用途：查询版本历史
- `POST /api/v1/snippets`
  - 用途：创建代码片段
- `PUT /api/v1/snippets/{id}`
  - 用途：更新代码片段并生成新版本
- `POST /api/v1/snippets/{id}/versions/{versionId}/restore`
  - 用途：将片段恢复到指定历史版本
- `DELETE /api/v1/snippets/{id}`
  - 用途：删除片段，同时清理关联收藏、点赞、评论和举报数据

## 公共广场

- `GET /api/v1/explore/snippets`
  - 用途：查询公共片段列表
  - 常用参数：`keyword`、`language`、`category`、`tag`
- `GET /api/v1/explore/meta`
  - 用途：获取分类、语言、热门标签和热门关键词
- `GET /api/v1/explore/history`
  - 用途：获取当前用户搜索历史
- `GET /api/v1/explore/favorites`
  - 用途：获取当前用户收藏的公共片段
- `POST /api/v1/explore/snippets/{id}/favorite`
  - 用途：切换收藏状态
- `POST /api/v1/explore/snippets/{id}/star`
  - 用途：切换点赞状态

## 社区互动

- `GET /api/v1/community/snippets/{id}/comments`
  - 用途：获取某个公共片段的评论和回复
- `POST /api/v1/community/snippets/{id}/comments`
  - 用途：发布评论或回复
  - 请求体：

```json
{
  "parentCommentId": 1,
  "content": "这段代码的边界处理可以再加强。"
}
```

- `POST /api/v1/community/snippets/{id}/reports`
  - 用途：提交举报
- `GET /api/v1/community/leaderboard`
  - 用途：获取社区排行榜
- `GET /api/v1/community/announcements`
  - 用途：获取公告流

## 后台管理

- `GET /api/v1/community/reports`
  - 用途：获取举报列表
  - 权限：管理员
- `PUT /api/v1/community/reports/{id}`
  - 用途：审核举报
  - 权限：管理员
  - 常用状态：`PENDING`、`APPROVED`、`REJECTED`
- `GET /api/v1/community/admin/overview`
  - 用途：获取后台统计看板
  - 权限：管理员
- `POST /api/v1/community/admin/announcements`
  - 用途：发布公告
  - 权限：管理员

## 调试建议

- 先通过 `POST /api/v1/auth/login` 获取 token，再调试需要登录的接口
- 公共演示可优先使用 `GET /api/v1/system/overview`、`GET /api/v1/explore/snippets`、`GET /api/v1/community/leaderboard`
- 若用于答辩演示，推荐按 `Login -> Explore -> Community -> Dashboard -> Snippets -> Profile -> Admin` 顺序操作
