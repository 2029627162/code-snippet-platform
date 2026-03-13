# 开发者代码片段管理与智能检索平台

面向开发者的前后端分离平台，用于完成代码片段沉淀、检索、共享、互动和后台治理。当前版本已经实现从用户登录、片段管理，到公共广场、社区互动和管理员后台的完整演示闭环，适合作为毕业设计系统演示与论文支撑项目。

## 项目概述

本系统围绕“代码片段”的完整生命周期展开设计，覆盖以下核心场景：

- 个人代码片段录入、编辑、删除和版本恢复
- 公开代码片段浏览、搜索、筛选、点赞和收藏
- 评论、回复、举报、公告和排行榜等社区互动
- 管理员举报审核、公告管理和平台统计看板

系统采用前后端分离架构：

- 前端负责交互工作台、页面状态和代码展示
- 后端负责认证授权、业务规则和数据组织
- 数据层负责用户、片段、版本、评论、举报和公告等业务数据持久化

## 技术栈

- 前端：React 19 + TypeScript + Vite
- 后端：Spring Boot 3.3.5 + Spring Security + JWT + Spring Data JPA
- 数据库：MySQL 8.0+（运行环境）
- 测试数据库：H2 内存数据库（测试环境）
- 代码展示：Shiki
- 代码格式化：Prettier、`sql-formatter`、`yaml`

## 当前已实现功能

### 1. 用户与权限

- 用户注册与登录
- JWT 无状态认证
- 当前用户资料查询与更新
- 普通用户、贡献者、管理员角色区分

### 2. 代码片段管理

- 代码片段新增、编辑、删除
- 个人片段列表与详情查看
- 标签、技术分类、难度、摘要、适用场景维护
- 历史版本生成、版本恢复、版本删除

### 3. 公共广场与检索

- 公开片段分页浏览
- 关键词搜索
- 编程语言筛选
- 技术分类筛选
- 标签筛选
- 热门标签与热门关键词
- 搜索历史与个人收藏列表

### 4. 社区互动

- 点赞与收藏
- 评论与回复
- 举报提交
- 公告流
- 社区动态流
- 片段排行榜与作者排行榜

### 5. 后台治理

- 举报列表与状态审核
- 公告发布、更新、撤销
- 平台统计看板

## 页面结构

- `Login`：系统介绍、阶段状态、登录注册入口
- `Explore`：公共广场、筛选搜索、收藏点赞、热门标签
- `Community`：评论回复、举报、公告、排行榜、动态流
- `Dashboard`：个人统计摘要与快捷入口
- `Snippets`：我的代码片段、详情、编辑、版本管理
- `Profile`：个人资料维护
- `Admin`：举报审核、公告管理、统计看板

## 项目结构

```text
.
├─ frontend/        前端工程（React + TypeScript + Vite）
├─ backend/         后端工程（Spring Boot + Security + JPA）
├─ init-db/         MySQL 初始化脚本
├─ docs/            项目规划、接口说明、演示流程
├─ design-system/   设计系统与页面设计稿
└─ 毕业论文/         开题报告、论文稿、答辩材料
```

## 运行要求

### 前置环境

- Node.js 18+
- npm 9+
- Java 21
- Maven 3.9+
- MySQL 8.0+

### 数据库默认配置

后端默认连接 MySQL：

- 数据库地址：`127.0.0.1:3306`
- 数据库名：`codesnippet_platform`
- 用户名：`root`
- 密码：`123456`

配置文件位置：

- [application.yml]

如果你的本地 MySQL 配置不同，请先修改该文件后再启动后端。

## 快速启动

### 1. 初始化数据库

按顺序执行 `init-db` 目录中的 SQL：

1. `01-create-database.sql`
2. `02-schema.sql`
3. `03-seed-demo-data.sql`
4. `04-upgrade-announcements-lifecycle.sql`
5. `05-drop-private-visibility.sql`

### 2. 启动后端

```bash
cd backend
mvn spring-boot:run
```

默认地址：

- `http://127.0.0.1:8080/`

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
```

默认地址：

- `http://127.0.0.1:5173/`

## 测试与验证

### 前端构建

```bash
cd frontend
npm run build
```

### 后端测试

```bash
cd backend
mvn test
```

当前后端测试已覆盖：

- 登录与工作台访问
- 片段创建、更新、版本恢复和删除
- 公共广场检索、收藏、点赞和历史记录
- 评论、回复、举报和管理员审核
- 公告管理与后台看板

## 演示账号

- 普通用户：`user@codesnippet.dev / 123456`
- 管理员：`admin@codesnippet.dev / 123456`

## 关键接口概览

### 认证与用户

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/auth/me`
- `PUT /api/v1/auth/me`

### 系统概览与工作台

- `GET /api/v1/system/overview`
- `GET /api/v1/dashboard/summary`

### 代码片段管理

- `GET /api/v1/snippets`
- `GET /api/v1/snippets/{id}`
- `GET /api/v1/snippets/{id}/versions`
- `POST /api/v1/snippets`
- `PUT /api/v1/snippets/{id}`
- `POST /api/v1/snippets/{id}/versions/{versionId}/restore`
- `DELETE /api/v1/snippets/{id}`

### 公共广场

- `GET /api/v1/explore/snippets`
- `GET /api/v1/explore/snippets/{id}`
- `GET /api/v1/explore/meta`
- `GET /api/v1/explore/history`
- `GET /api/v1/explore/favorites`
- `POST /api/v1/explore/snippets/{id}/favorite`
- `POST /api/v1/explore/snippets/{id}/star`

### 社区与后台

- `GET /api/v1/community/snippets/{id}/comments`
- `POST /api/v1/community/snippets/{id}/comments`
- `POST /api/v1/community/snippets/{id}/reports`
- `GET /api/v1/community/leaderboard`
- `GET /api/v1/community/feed`
- `GET /api/v1/community/announcements`
- `GET /api/v1/community/reports`
- `PUT /api/v1/community/reports/{id}`
- `GET /api/v1/community/admin/overview`
- `POST /api/v1/community/admin/announcements`

更完整的接口说明见：

- [api-reference.md]

## 推荐演示顺序

1. `Login`
说明系统目标、模块组成和当前阶段。

2. `Explore`
演示公开片段浏览、搜索、筛选、收藏和点赞。

3. `Community`
演示评论、回复、举报、公告流、排行榜和动态流。

4. `Dashboard` + `Snippets` + `Profile`
演示个人统计、片段创建编辑、版本恢复和资料维护。

5. `Admin`
演示举报审核、公告管理和后台统计看板。


## 当前版本边界

当前版本以“可运行、可演示、可写入论文”为目标，已具备完整业务闭环，但仍有以下边界：

- 检索能力主要基于关系型条件过滤，尚未接入 Elasticsearch
- 编辑器仍以文本输入和前端格式化为主，尚未接入 Monaco Editor
- 缓存、审计日志和推荐算法仍处于预留扩展阶段

## 后续扩展方向

- 接入 Redis 做热词、排行榜和高频接口缓存
- 接入 Elasticsearch 增强全文检索和推荐能力
- 集成 Monaco Editor 提升代码编辑体验
- 增加审计日志与更细粒度角色权限
- 扩展为团队协作型知识共享平台