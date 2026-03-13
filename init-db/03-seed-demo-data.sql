-- MySQL 8.0+
-- Rich demo data for the graduation-project system.
-- All seeded accounts use password: 123456

USE codesnippet_platform;

SET FOREIGN_KEY_CHECKS = 0;

DELETE FROM announcements;
DELETE FROM snippet_reports;
DELETE FROM snippet_comments;
DELETE FROM snippet_stars;
DELETE FROM snippet_favorites;
DELETE FROM search_history;
DELETE FROM snippet_versions;
DELETE FROM snippet_tags;
DELETE FROM snippets;
DELETE FROM users;

SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO users (
    id,
    email,
    display_name,
    organization,
    location,
    bio,
    password_hash,
    role,
    created_at,
    updated_at
) VALUES
    (1, 'admin@codesnippet.dev', '系统管理员', '代码片段实验室', '上海', '负责平台审核、公告发布和演示环境维护。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'ADMIN', '2026-03-01 09:00:00.000000', '2026-03-10 18:00:00.000000'),
    (2, 'user@codesnippet.dev', '陈子昂', '星川信息科技', '上海', '负责中后台系统开发，平时会整理权限、检索和导出类片段。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 09:05:00.000000', '2026-03-10 17:20:00.000000'),
    (3, 'liuyuting@codesnippet.dev', '刘雨桐', '云栖零售平台', '杭州', '关注 Spring Boot 和 React 工程化，习惯把常用业务代码沉淀成模板。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'CONTRIBUTOR', '2026-03-01 09:10:00.000000', '2026-03-10 16:55:00.000000'),
    (4, 'zhaoming@codesnippet.dev', '赵明远', '海屿电商', '南京', '主要做前端体验优化，常分享 Vue、搜索和高亮相关片段。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'CONTRIBUTOR', '2026-03-01 09:20:00.000000', '2026-03-10 16:40:00.000000'),
    (5, 'wangnan@codesnippet.dev', '王楠', '北辰仓储系统', '苏州', '做订单和库存系统，常整理 Node.js 上传、日志和接口治理代码。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 09:30:00.000000', '2026-03-10 15:50:00.000000'),
    (6, 'zhoulin@codesnippet.dev', '周琳', '数舟数据服务', '成都', '负责 Python 数据处理与日志治理，偏好简单但可复用的工具类片段。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 09:35:00.000000', '2026-03-10 16:10:00.000000'),
    (7, 'hejiacheng@codesnippet.dev', '何嘉诚', '青禾教育云', '广州', '负责权限体系、微服务网关和容器化部署，喜欢总结完整业务流程。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'CONTRIBUTOR', '2026-03-01 09:40:00.000000', '2026-03-10 17:05:00.000000'),
    (8, 'sunxue@codesnippet.dev', '孙雪', '沐风生活服务', '武汉', '主要负责小程序和运营活动页，对登录态和上传体验比较关注。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 09:45:00.000000', '2026-03-10 15:20:00.000000'),
    (9, 'linchen@codesnippet.dev', '林宸', '潮汐内容平台', '北京', '负责搜索、推荐和消息链路，平时沉淀中间件和性能调优片段。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'CONTRIBUTOR', '2026-03-01 09:50:00.000000', '2026-03-10 16:30:00.000000'),
    (10, 'gaoyue@codesnippet.dev', '高月', '深蓝运维服务', '西安', '偏运维和自动化，整理过不少 Linux、Nginx 和 Docker 的日常脚本。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 10:00:00.000000', '2026-03-10 15:10:00.000000'),
    (11, 'tanghao@codesnippet.dev', '唐昊', '曜石金融科技', '深圳', '负责数据库性能和风控链路，分享的片段更偏排障和数据治理。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'USER', '2026-03-01 10:10:00.000000', '2026-03-10 14:50:00.000000'),
    (12, 'xufei@codesnippet.dev', '许飞', '知行供应链', '青岛', '主要做报表导出、批处理和消息补偿，希望把重复劳动沉淀成稳定模板。', '$2b$12$ilMI2nqVgsxNPQBR.t2PhOfbALO7QYXjL.awN5.PIIbzqVvhO3Jga', 'CONTRIBUTOR', '2026-03-01 10:20:00.000000', '2026-03-10 16:45:00.000000');

INSERT INTO snippets (
    id,
    title,
    language,
    tech_category,
    visibility,
    difficulty,
    description,
    usage_scenario,
    code_content,
    author_id,
    created_at,
    updated_at,
    star_count
) VALUES
    (1, 'Spring Boot 接口统一返回体封装', 'Java', '后端', 'PUBLIC', 'INTERMEDIATE', '适用于中后台项目的统一响应结构，方便前后端约定成功态、消息和数据体。', '后台管理接口、移动端聚合接口', 'public record ApiResult<T>(boolean success, String message, T data) { public static <T> ApiResult<T> ok(T data) { return new ApiResult<>(true, "请求成功", data); } }', 3, '2026-03-02 09:00:00.000000', '2026-03-10 09:40:00.000000', 4),
    (2, 'Vue3 图片懒加载指令', 'TypeScript', '前端', 'PUBLIC', 'BEGINNER', '使用 IntersectionObserver 封装图片懒加载指令，适合商品列表和内容流场景。', '电商列表页、图文资讯流', 'app.directive("lazy", { mounted(el) { const observer = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) { el.src = el.dataset.src; observer.unobserve(el); } }); observer.observe(el); } });', 4, '2026-03-02 09:20:00.000000', '2026-03-08 14:10:00.000000', 3),
    (3, 'MyBatis 批量插入操作日志模板', 'Java', '数据库', 'DRAFT', 'INTERMEDIATE', '用于批量写入操作日志和审计数据，避免逐条插入带来的性能损耗。', '后台审计日志、批量导入记录', 'INSERT INTO operation_log(user_id, action, created_at) VALUES <foreach collection="list" item="item" separator=",">(#{item.userId}, #{item.action}, NOW())</foreach>', 2, '2026-03-02 09:40:00.000000', '2026-03-07 11:30:00.000000', 0),
    (4, 'Redis 热门搜索词滚动榜草稿', 'Python', '缓存', 'DRAFT', 'BEGINNER', '按搜索词频次递增的简单草稿，后续计划接入定时归档和排行榜接口。', '站内搜索热词统计', 'def increase_hot_keyword(redis_client, keyword): redis_client.zincrby("hot_keywords", 1, keyword)', 2, '2026-03-02 10:00:00.000000', '2026-03-06 18:20:00.000000', 0),
    (5, 'React 权限路由守卫 Hook', 'TypeScript', '前端', 'PUBLIC', 'INTERMEDIATE', '按权限点和角色组合判断页面是否可访问，适合管理后台做细粒度路由拦截。', '运营后台、角色权限系统', 'export function usePermissionGuard(requiredPerms: string[]) { return requiredPerms.every((key) => currentPerms.includes(key)); }', 7, '2026-03-02 10:20:00.000000', '2026-03-10 10:30:00.000000', 5),
    (6, 'Nginx 反向代理与 WebSocket 配置', 'Nginx', '运维', 'PUBLIC', 'INTERMEDIATE', '解决前后端分离部署时的接口转发和 WebSocket 升级问题。', '统一网关、消息通知服务', 'location /ws/ { proxy_pass http://app; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade"; }', 9, '2026-03-02 10:40:00.000000', '2026-03-08 16:20:00.000000', 3),
    (7, 'Python 日志脱敏过滤器', 'Python', '后端', 'PUBLIC', 'INTERMEDIATE', '对手机号、身份证号和银行卡字段进行脱敏，便于测试与线上日志统一治理。', '日志采集、异常排查、接口审计', 'def mask_sensitive(message): return re.sub(r"(?<=身份证号:)\\d{10}", "**********", message)', 6, '2026-03-02 11:00:00.000000', '2026-03-09 09:50:00.000000', 4),
    (8, 'Java 大数据量 Excel 分页导出', 'Java', '数据处理', 'PUBLIC', 'ADVANCED', '使用 EasyExcel 分页写入，降低大报表导出时的内存占用。', '订单导出、财务报表、运营数据明细', 'EasyExcel.write(outputStream).registerWriteHandler(widthStrategy).sheet("订单报表").doWrite(rows);', 12, '2026-03-02 11:20:00.000000', '2026-03-10 11:10:00.000000', 4),
    (9, 'Node.js 文件分片上传合并', 'JavaScript', '后端', 'PUBLIC', 'INTERMEDIATE', '把大文件拆片上传后在服务端合并，适合头像、资料包和视频素材上传。', '素材中心、招聘附件、培训资料上传', 'fs.createReadStream(chunkPath).pipe(fs.createWriteStream(targetPath, { flags: "a" }));', 5, '2026-03-02 11:40:00.000000', '2026-03-07 19:00:00.000000', 3),
    (10, 'SQL 慢查询定位脚本', 'SQL', '数据库', 'PUBLIC', 'INTERMEDIATE', '基于 performance_schema 查询高耗时 SQL，适合日常巡检和线上排障。', '数据库巡检、性能问题定位', 'SELECT digest_text, count_star, avg_timer_wait FROM events_statements_summary_by_digest ORDER BY avg_timer_wait DESC LIMIT 20;', 11, '2026-03-02 12:00:00.000000', '2026-03-08 17:30:00.000000', 2),
    (11, '微信小程序登录态校验流程', 'Java', '后端', 'PUBLIC', 'INTERMEDIATE', '整理 code2Session 返回结果校验逻辑，避免 session_key 丢失导致的异常登录态。', '小程序用户登录、绑定手机号流程', 'if (!sessionKey || !openid) { throw new BizException("微信登录态失效"); }', 8, '2026-03-02 12:20:00.000000', '2026-03-09 13:30:00.000000', 3),
    (12, 'Linux 定时清理归档日志脚本', 'Shell', '运维', 'PUBLIC', 'BEGINNER', '按目录和时间批量清理历史日志，适合演示基础运维脚本管理。', '归档目录维护、磁盘空间回收', 'find /data/archive -type f -mtime +30 -name "*.log" -print0 | xargs -0 rm -f', 10, '2026-03-02 13:00:00.000000', '2026-03-07 15:20:00.000000', 2),
    (13, 'Elasticsearch 搜索高亮配置示例', 'Java', '搜索', 'PUBLIC', 'ADVANCED', '演示查询条件、高亮标签和字段配置，适合商品和内容搜索。', '商品搜索、文档搜索、知识库检索', 'HighlightBuilder builder = new HighlightBuilder().field("name").preTags("<em>").postTags("</em>");', 4, '2026-03-02 13:20:00.000000', '2026-03-10 12:10:00.000000', 5),
    (14, 'Docker Compose 本地开发编排', 'YAML', '运维', 'PUBLIC', 'BEGINNER', '把接口服务、MySQL 和 Redis 组合成一套本地开发环境，方便新人快速启动。', '本地联调、演示环境、开发机初始化', 'services: { api: { image: "openjdk:21-jdk", ports: ["8080:8080"] }, mysql: { image: "mysql:8.0" }, redis: { image: "redis:7" } }', 7, '2026-03-02 13:40:00.000000', '2026-03-09 18:00:00.000000', 4),
    (15, 'Spring Security JWT 刷新令牌流程', 'Java', '后端', 'PUBLIC', 'ADVANCED', '适合讲解 access token 与 refresh token 的分工，也是毕业设计演示里很容易展开的一个能力点。', '统一登录、长会话续签、后台权限系统', 'String refreshToken = jwtService.generateRefreshToken(userId);', 1, '2026-03-02 14:00:00.000000', '2026-03-10 14:20:00.000000', 6),
    (16, 'React 表格虚拟滚动封装', 'TypeScript', '前端', 'PUBLIC', 'ADVANCED', '封装长列表虚拟滚动逻辑，提升代码片段列表和日志表格的渲染性能。', '运营列表、日志表格、报表预览', 'const rowVirtualizer = useVirtualizer({ count: rows.length, getScrollElement: () => parentRef.current, estimateSize: () => 48 });', 3, '2026-03-02 14:20:00.000000', '2026-03-10 15:00:00.000000', 4),
    (17, 'FastAPI 文件下载鉴权接口', 'Python', '后端', 'DRAFT', 'INTERMEDIATE', '通过 token 校验下载权限，适合内部资料中心和合同附件系统。', '内部文件下载、授权附件访问', 'async def download_file(token: str): user = verify_token(token); return FileResponse(path=user.file_path)', 6, '2026-03-02 14:40:00.000000', '2026-03-08 11:00:00.000000', 0),
    (18, 'Kafka 消费失败重试与死信队列', 'Java', '中间件', 'PUBLIC', 'ADVANCED', '处理异步消费失败重试与死信转储，是消息型系统里很常见的稳定性方案。', '订单事件、库存同步、异步通知补偿', '@KafkaListener(topics = "order-created-dlt") public void handleRetry(String payload) { log.warn("进入死信队列: {}", payload); }', 9, '2026-03-02 15:00:00.000000', '2026-03-09 20:10:00.000000', 3);

INSERT INTO snippet_tags (snippet_id, tag_name) VALUES
    (1, 'spring-boot'), (1, '统一返回体'), (1, 'api'),
    (2, 'vue3'), (2, '懒加载'), (2, '图片优化'),
    (3, 'mybatis'), (3, '批量插入'), (3, '审计日志'),
    (4, 'redis'), (4, '热词'), (4, '排行榜'),
    (5, 'react'), (5, '权限路由'), (5, 'hook'),
    (6, 'nginx'), (6, 'websocket'), (6, '反向代理'),
    (7, 'python'), (7, '日志脱敏'), (7, '安全'),
    (8, 'java'), (8, 'easyexcel'), (8, '报表导出'),
    (9, 'nodejs'), (9, '分片上传'), (9, '文件处理'),
    (10, 'mysql'), (10, '慢查询'), (10, '巡检'),
    (11, '微信小程序'), (11, '登录态'), (11, 'session'),
    (12, 'linux'), (12, '脚本'), (12, '日志清理'),
    (13, 'elasticsearch'), (13, '高亮'), (13, '搜索'),
    (14, 'docker-compose'), (14, '本地联调'), (14, '环境编排'),
    (15, 'jwt'), (15, '刷新令牌'), (15, 'spring-security'),
    (16, 'react'), (16, '虚拟滚动'), (16, '表格性能'),
    (17, 'fastapi'), (17, '鉴权下载'), (17, '文件服务'),
    (18, 'kafka'), (18, '重试机制'), (18, '死信队列');

INSERT INTO snippet_versions (
    id,
    snippet_id,
    version_number,
    title,
    language,
    tech_category,
    visibility,
    difficulty,
    description,
    usage_scenario,
    code_content,
    tags_snapshot,
    created_at
) VALUES
    (1, 1, 1, 'Spring Boot 接口统一返回体封装', 'Java', '后端', 'PUBLIC', 'INTERMEDIATE', '第一版统一返回结构，先解决接口层字段不一致问题。', '后台管理接口、移动端聚合接口', 'public record ApiResult<T>(boolean success, String message, T data) { }', 'spring-boot,统一返回体,api', '2026-03-02 09:00:00.000000'),
    (2, 1, 2, 'Spring Boot 接口统一返回体封装', 'Java', '后端', 'PUBLIC', 'INTERMEDIATE', '补充静态工厂方法，方便统一返回成功和失败结果。', '后台管理接口、移动端聚合接口', 'public record ApiResult<T>(boolean success, String message, T data) { public static <T> ApiResult<T> ok(T data) { return new ApiResult<>(true, "请求成功", data); } }', 'spring-boot,统一返回体,api', '2026-03-10 09:40:00.000000'),
    (3, 2, 1, 'Vue3 图片懒加载指令', 'TypeScript', '前端', 'PUBLIC', 'BEGINNER', '基础版图片懒加载指令。', '电商列表页、图文资讯流', 'app.directive("lazy", { mounted(el) { el.src = el.dataset.src; } });', 'vue3,懒加载,图片优化', '2026-03-02 09:20:00.000000'),
    (4, 3, 1, 'MyBatis 批量插入操作日志模板', 'Java', '数据库', 'DRAFT', 'INTERMEDIATE', '批量写入日志场景的 SQL 模板。', '后台审计日志、批量导入记录', 'INSERT INTO operation_log(user_id, action, created_at) VALUES <foreach collection="list" item="item" separator=",">(#{item.userId}, #{item.action}, NOW())</foreach>', 'mybatis,批量插入,审计日志', '2026-03-02 09:40:00.000000'),
    (5, 4, 1, 'Redis 热门搜索词滚动榜草稿', 'Python', '缓存', 'DRAFT', 'BEGINNER', '热词统计的草稿版本。', '站内搜索热词统计', 'def increase_hot_keyword(redis_client, keyword): redis_client.zincrby("hot_keywords", 1, keyword)', 'redis,热词,排行榜', '2026-03-02 10:00:00.000000'),
    (6, 5, 1, 'React 权限路由守卫 Hook', 'TypeScript', '前端', 'PUBLIC', 'INTERMEDIATE', '第一版按权限点做页面可见性判断。', '运营后台、角色权限系统', 'export function usePermissionGuard(requiredPerms: string[]) { return requiredPerms.every((key) => currentPerms.includes(key)); }', 'react,权限路由,hook', '2026-03-02 10:20:00.000000'),
    (7, 5, 2, 'React 权限路由守卫 Hook', 'TypeScript', '前端', 'PUBLIC', 'INTERMEDIATE', '新增角色兜底逻辑，适合毕业设计演示菜单与按钮双层权限校验。', '运营后台、角色权限系统', 'export function usePermissionGuard(requiredPerms: string[], roles: string[]) { return roles.includes(currentRole) || requiredPerms.every((key) => currentPerms.includes(key)); }', 'react,权限路由,hook', '2026-03-10 10:30:00.000000'),
    (8, 6, 1, 'Nginx 反向代理与 WebSocket 配置', 'Nginx', '运维', 'PUBLIC', 'INTERMEDIATE', '解决网关代理和实时消息连接升级问题。', '统一网关、消息通知服务', 'location /ws/ { proxy_pass http://app; proxy_set_header Upgrade $http_upgrade; proxy_set_header Connection "upgrade"; }', 'nginx,websocket,反向代理', '2026-03-02 10:40:00.000000'),
    (9, 7, 1, 'Python 日志脱敏过滤器', 'Python', '后端', 'PUBLIC', 'INTERMEDIATE', '日志脱敏基础版。', '日志采集、异常排查、接口审计', 'def mask_sensitive(message): return re.sub(r"(?<=身份证号:)\\d{10}", "**********", message)', 'python,日志脱敏,安全', '2026-03-02 11:00:00.000000'),
    (10, 8, 1, 'Java 大数据量 Excel 分页导出', 'Java', '数据处理', 'PUBLIC', 'ADVANCED', '第一版只做分页写入，适合演示导出主流程。', '订单导出、财务报表、运营数据明细', 'EasyExcel.write(outputStream).sheet("订单报表").doWrite(rows);', 'java,easyexcel,报表导出', '2026-03-02 11:20:00.000000'),
    (11, 8, 2, 'Java 大数据量 Excel 分页导出', 'Java', '数据处理', 'PUBLIC', 'ADVANCED', '补充列宽策略和大字段处理，更接近生产环境使用方式。', '订单导出、财务报表、运营数据明细', 'EasyExcel.write(outputStream).registerWriteHandler(widthStrategy).sheet("订单报表").doWrite(rows);', 'java,easyexcel,报表导出', '2026-03-10 11:10:00.000000'),
    (12, 9, 1, 'Node.js 文件分片上传合并', 'JavaScript', '后端', 'PUBLIC', 'INTERMEDIATE', '上传切片合并的基础实现。', '素材中心、招聘附件、培训资料上传', 'fs.createReadStream(chunkPath).pipe(fs.createWriteStream(targetPath, { flags: "a" }));', 'nodejs,分片上传,文件处理', '2026-03-02 11:40:00.000000'),
    (13, 10, 1, 'SQL 慢查询定位脚本', 'SQL', '数据库', 'PUBLIC', 'INTERMEDIATE', '适合 DBA 或开发自查慢 SQL。', '数据库巡检、性能问题定位', 'SELECT digest_text, count_star, avg_timer_wait FROM events_statements_summary_by_digest ORDER BY avg_timer_wait DESC LIMIT 20;', 'mysql,慢查询,巡检', '2026-03-02 12:00:00.000000'),
    (14, 11, 1, '微信小程序登录态校验流程', 'Java', '后端', 'PUBLIC', 'INTERMEDIATE', '用于 code2Session 返回结果校验。', '小程序用户登录、绑定手机号流程', 'if (!sessionKey || !openid) { throw new BizException("微信登录态失效"); }', '微信小程序,登录态,session', '2026-03-02 12:20:00.000000'),
    (15, 12, 1, 'Linux 定时清理归档日志脚本', 'Shell', '运维', 'PUBLIC', 'BEGINNER', '基础版日志清理脚本。', '归档目录维护、磁盘空间回收', 'find /data/archive -type f -mtime +30 -name "*.log" -print0 | xargs -0 rm -f', 'linux,脚本,日志清理', '2026-03-02 13:00:00.000000'),
    (16, 13, 1, 'Elasticsearch 搜索高亮配置示例', 'Java', '搜索', 'PUBLIC', 'ADVANCED', '先完成高亮基础配置。', '商品搜索、文档搜索、知识库检索', 'HighlightBuilder builder = new HighlightBuilder().field("name");', 'elasticsearch,高亮,搜索', '2026-03-02 13:20:00.000000'),
    (17, 13, 2, 'Elasticsearch 搜索高亮配置示例', 'Java', '搜索', 'PUBLIC', 'ADVANCED', '补充前后置标签和多字段高亮，便于答辩时讲检索体验。', '商品搜索、文档搜索、知识库检索', 'HighlightBuilder builder = new HighlightBuilder().field("name").preTags("<em>").postTags("</em>");', 'elasticsearch,高亮,搜索', '2026-03-10 12:10:00.000000'),
    (18, 14, 1, 'Docker Compose 本地开发编排', 'YAML', '运维', 'PUBLIC', 'BEGINNER', '快速拉起接口服务、数据库和缓存。', '本地联调、演示环境、开发机初始化', 'services: { api: { image: "openjdk:21-jdk", ports: ["8080:8080"] }, mysql: { image: "mysql:8.0" }, redis: { image: "redis:7" } }', 'docker-compose,本地联调,环境编排', '2026-03-02 13:40:00.000000'),
    (19, 15, 1, 'Spring Security JWT 刷新令牌流程', 'Java', '后端', 'PUBLIC', 'ADVANCED', '第一版完成 token 刷新主流程。', '统一登录、长会话续签、后台权限系统', 'String refreshToken = jwtService.generateRefreshToken(userId);', 'jwt,刷新令牌,spring-security', '2026-03-02 14:00:00.000000'),
    (20, 15, 2, 'Spring Security JWT 刷新令牌流程', 'Java', '后端', 'PUBLIC', 'ADVANCED', '补充 refresh token 单独校验和吊销思路，更适合毕业设计展示安全设计。', '统一登录、长会话续签、后台权限系统', 'String refreshToken = jwtService.generateRefreshToken(userId); jwtService.validateRefreshToken(refreshToken);', 'jwt,刷新令牌,spring-security', '2026-03-10 14:20:00.000000'),
    (21, 16, 1, 'React 表格虚拟滚动封装', 'TypeScript', '前端', 'PUBLIC', 'ADVANCED', '第一版长列表虚拟渲染。', '运营列表、日志表格、报表预览', 'const rowVirtualizer = useVirtualizer({ count: rows.length, getScrollElement: () => parentRef.current });', 'react,虚拟滚动,表格性能', '2026-03-02 14:20:00.000000'),
    (22, 16, 2, 'React 表格虚拟滚动封装', 'TypeScript', '前端', 'PUBLIC', 'ADVANCED', '补充估算高度逻辑，滚动体验更稳定。', '运营列表、日志表格、报表预览', 'const rowVirtualizer = useVirtualizer({ count: rows.length, getScrollElement: () => parentRef.current, estimateSize: () => 48 });', 'react,虚拟滚动,表格性能', '2026-03-10 15:00:00.000000'),
    (23, 17, 1, 'FastAPI 文件下载鉴权接口', 'Python', '后端', 'DRAFT', 'INTERMEDIATE', '内部文件下载接口的鉴权方案。', '内部文件下载、授权附件访问', 'async def download_file(token: str): user = verify_token(token); return FileResponse(path=user.file_path)', 'fastapi,鉴权下载,文件服务', '2026-03-02 14:40:00.000000'),
    (24, 18, 1, 'Kafka 消费失败重试与死信队列', 'Java', '中间件', 'PUBLIC', 'ADVANCED', '消费异常重试与死信队列示例。', '订单事件、库存同步、异步通知补偿', '@KafkaListener(topics = "order-created-dlt") public void handleRetry(String payload) { log.warn("进入死信队列: {}", payload); }', 'kafka,重试机制,死信队列', '2026-03-02 15:00:00.000000');

INSERT INTO search_history (id, user_id, keyword, searched_at) VALUES
    (1, 2, 'JWT 刷新', '2026-03-10 09:05:00.000000'),
    (2, 2, '虚拟滚动', '2026-03-10 09:08:00.000000'),
    (3, 2, 'Excel 导出', '2026-03-10 09:10:00.000000'),
    (4, 3, '统一返回体', '2026-03-10 09:12:00.000000'),
    (5, 3, 'Docker Compose', '2026-03-10 09:15:00.000000'),
    (6, 3, 'Kafka 死信队列', '2026-03-10 09:18:00.000000'),
    (7, 4, '高亮搜索', '2026-03-10 09:20:00.000000'),
    (8, 4, 'Vue 图片懒加载', '2026-03-10 09:22:00.000000'),
    (9, 5, '分片上传', '2026-03-10 09:24:00.000000'),
    (10, 5, '权限路由', '2026-03-10 09:26:00.000000'),
    (11, 6, '日志脱敏', '2026-03-10 09:28:00.000000'),
    (12, 6, 'FastAPI 下载鉴权', '2026-03-10 09:30:00.000000'),
    (13, 7, 'Spring Security', '2026-03-10 09:32:00.000000'),
    (14, 7, 'Nginx WebSocket', '2026-03-10 09:34:00.000000'),
    (15, 8, '小程序登录态', '2026-03-10 09:36:00.000000'),
    (16, 8, '文件上传', '2026-03-10 09:38:00.000000'),
    (17, 9, 'Elasticsearch 高亮', '2026-03-10 09:40:00.000000'),
    (18, 9, '消息重试', '2026-03-10 09:42:00.000000'),
    (19, 10, '日志清理脚本', '2026-03-10 09:44:00.000000'),
    (20, 10, 'Docker 本地联调', '2026-03-10 09:46:00.000000'),
    (21, 11, '慢查询定位', '2026-03-10 09:48:00.000000'),
    (22, 11, '批量插入日志', '2026-03-10 09:50:00.000000'),
    (23, 12, 'EasyExcel 分页导出', '2026-03-10 09:52:00.000000'),
    (24, 12, '权限菜单设计', '2026-03-10 09:54:00.000000');

INSERT INTO snippet_favorites (id, user_id, snippet_id, created_at) VALUES
    (1, 2, 1, '2026-03-10 10:05:00.000000'),
    (2, 2, 5, '2026-03-10 10:06:00.000000'),
    (3, 2, 8, '2026-03-10 10:07:00.000000'),
    (4, 2, 15, '2026-03-10 10:08:00.000000'),
    (5, 2, 16, '2026-03-10 10:09:00.000000'),
    (6, 3, 13, '2026-03-10 10:10:00.000000'),
    (7, 3, 14, '2026-03-10 10:11:00.000000'),
    (8, 3, 15, '2026-03-10 10:12:00.000000'),
    (9, 4, 1, '2026-03-10 10:13:00.000000'),
    (10, 4, 5, '2026-03-10 10:14:00.000000'),
    (11, 4, 13, '2026-03-10 10:15:00.000000'),
    (12, 5, 6, '2026-03-10 10:16:00.000000'),
    (13, 5, 11, '2026-03-10 10:17:00.000000'),
    (14, 5, 14, '2026-03-10 10:18:00.000000'),
    (15, 6, 2, '2026-03-10 10:19:00.000000'),
    (16, 6, 7, '2026-03-10 10:20:00.000000'),
    (17, 6, 15, '2026-03-10 10:21:00.000000'),
    (18, 7, 18, '2026-03-10 10:22:00.000000'),
    (19, 7, 8, '2026-03-10 10:23:00.000000'),
    (20, 8, 5, '2026-03-10 10:24:00.000000'),
    (21, 8, 16, '2026-03-10 10:25:00.000000'),
    (22, 9, 11, '2026-03-10 10:26:00.000000'),
    (23, 9, 15, '2026-03-10 10:27:00.000000');

INSERT INTO snippet_stars (id, user_id, snippet_id, created_at) VALUES
    (1, 2, 1, '2026-03-10 10:30:00.000000'),
    (2, 4, 1, '2026-03-10 10:31:00.000000'),
    (3, 5, 1, '2026-03-10 10:32:00.000000'),
    (4, 7, 1, '2026-03-10 10:33:00.000000'),
    (5, 2, 2, '2026-03-10 10:34:00.000000'),
    (6, 3, 2, '2026-03-10 10:35:00.000000'),
    (7, 6, 2, '2026-03-10 10:36:00.000000'),
    (8, 2, 5, '2026-03-10 10:37:00.000000'),
    (9, 3, 5, '2026-03-10 10:38:00.000000'),
    (10, 4, 5, '2026-03-10 10:39:00.000000'),
    (11, 6, 5, '2026-03-10 10:40:00.000000'),
    (12, 8, 5, '2026-03-10 10:41:00.000000'),
    (13, 2, 6, '2026-03-10 10:42:00.000000'),
    (14, 5, 6, '2026-03-10 10:43:00.000000'),
    (15, 12, 6, '2026-03-10 10:44:00.000000'),
    (16, 1, 7, '2026-03-10 10:45:00.000000'),
    (17, 2, 7, '2026-03-10 10:46:00.000000'),
    (18, 10, 7, '2026-03-10 10:47:00.000000'),
    (19, 11, 7, '2026-03-10 10:48:00.000000'),
    (20, 2, 8, '2026-03-10 10:49:00.000000'),
    (21, 3, 8, '2026-03-10 10:50:00.000000'),
    (22, 5, 8, '2026-03-10 10:51:00.000000'),
    (23, 9, 8, '2026-03-10 10:52:00.000000'),
    (24, 3, 9, '2026-03-10 10:53:00.000000'),
    (25, 4, 9, '2026-03-10 10:54:00.000000'),
    (26, 12, 9, '2026-03-10 10:55:00.000000'),
    (27, 1, 10, '2026-03-10 10:56:00.000000'),
    (28, 8, 10, '2026-03-10 10:57:00.000000'),
    (29, 2, 11, '2026-03-10 10:58:00.000000'),
    (30, 5, 11, '2026-03-10 10:59:00.000000'),
    (31, 9, 11, '2026-03-10 11:00:00.000000'),
    (32, 3, 12, '2026-03-10 11:01:00.000000'),
    (33, 10, 12, '2026-03-10 11:02:00.000000'),
    (34, 1, 13, '2026-03-10 11:03:00.000000'),
    (35, 2, 13, '2026-03-10 11:04:00.000000'),
    (36, 4, 13, '2026-03-10 11:05:00.000000'),
    (37, 6, 13, '2026-03-10 11:06:00.000000'),
    (38, 8, 13, '2026-03-10 11:07:00.000000'),
    (39, 2, 14, '2026-03-10 11:08:00.000000'),
    (40, 3, 14, '2026-03-10 11:09:00.000000'),
    (41, 5, 14, '2026-03-10 11:10:00.000000'),
    (42, 10, 14, '2026-03-10 11:11:00.000000'),
    (43, 2, 15, '2026-03-10 11:12:00.000000'),
    (44, 3, 15, '2026-03-10 11:13:00.000000'),
    (45, 4, 15, '2026-03-10 11:14:00.000000'),
    (46, 5, 15, '2026-03-10 11:15:00.000000'),
    (47, 6, 15, '2026-03-10 11:16:00.000000'),
    (48, 7, 15, '2026-03-10 11:17:00.000000'),
    (49, 2, 16, '2026-03-10 11:18:00.000000'),
    (50, 4, 16, '2026-03-10 11:19:00.000000'),
    (51, 8, 16, '2026-03-10 11:20:00.000000'),
    (52, 11, 16, '2026-03-10 11:21:00.000000'),
    (53, 1, 18, '2026-03-10 11:22:00.000000'),
    (54, 7, 18, '2026-03-10 11:23:00.000000'),
    (55, 12, 18, '2026-03-10 11:24:00.000000');

INSERT INTO snippet_comments (
    id,
    snippet_id,
    author_id,
    parent_comment_id,
    content,
    created_at,
    updated_at
) VALUES
    (1, 15, 2, NULL, '这一版把 access token 和 refresh token 的职责分开了，答辩时很好讲。', '2026-03-10 11:30:00.000000', '2026-03-10 11:30:00.000000'),
    (2, 15, 1, 1, '对，控制器里只接收 refresh token，便于后面扩展单独吊销逻辑。', '2026-03-10 11:33:00.000000', '2026-03-10 11:33:00.000000'),
    (3, 15, 7, NULL, '如果后续接 Redis 黑名单，这个片段还能继续扩展成完整的登出方案。', '2026-03-10 11:36:00.000000', '2026-03-10 11:36:00.000000'),
    (4, 15, 2, 3, '这个点我准备放到系统扩展方向里，和 MySQL、ES 一起讲。', '2026-03-10 11:39:00.000000', '2026-03-10 11:39:00.000000'),
    (5, 1, 5, NULL, '统一返回体这个片段很适合放在系统首页的能力说明里。', '2026-03-10 11:42:00.000000', '2026-03-10 11:42:00.000000'),
    (6, 1, 3, 5, '我后来补了静态工厂方法，前端拿到 success 和 message 会更稳定。', '2026-03-10 11:45:00.000000', '2026-03-10 11:45:00.000000'),
    (7, 5, 8, NULL, '这个 Hook 如果再补一个按钮级权限判断，后台页面会更完整。', '2026-03-10 11:48:00.000000', '2026-03-10 11:48:00.000000'),
    (8, 5, 7, 7, '已经在第二版里加了角色兜底逻辑，后面可以继续拆成菜单权限和操作权限。', '2026-03-10 11:51:00.000000', '2026-03-10 11:51:00.000000'),
    (9, 8, 2, NULL, '分页导出这段代码很真实，运营同学经常会提几十万行的导出需求。', '2026-03-10 11:54:00.000000', '2026-03-10 11:54:00.000000'),
    (10, 8, 12, 9, '对，所以第二版我补了列宽策略和大字段处理，避免导出结果太难看。', '2026-03-10 11:57:00.000000', '2026-03-10 11:57:00.000000'),
    (11, 13, 9, NULL, '检索页如果要更像真实业务，这个高亮配置是必须要展示的。', '2026-03-10 12:00:00.000000', '2026-03-10 12:00:00.000000'),
    (12, 13, 4, 11, '是的，我专门补了 em 标签，方便前端直接做命中样式。', '2026-03-10 12:03:00.000000', '2026-03-10 12:03:00.000000'),
    (13, 18, 12, NULL, '消息重试和死信队列这块很适合拿来讲系统稳定性设计。', '2026-03-10 12:06:00.000000', '2026-03-10 12:06:00.000000'),
    (14, 18, 9, 13, '我这里先保留了核心监听逻辑，后续还能补失败次数和人工补偿。', '2026-03-10 12:09:00.000000', '2026-03-10 12:09:00.000000'),
    (15, 2, 6, NULL, '懒加载指令放在公共广场里很合适，老师看界面时也容易理解用途。', '2026-03-10 12:12:00.000000', '2026-03-10 12:12:00.000000'),
    (16, 2, 4, 15, '我把实现控制在一屏以内，就是为了演示时能快速讲清楚。', '2026-03-10 12:15:00.000000', '2026-03-10 12:15:00.000000');

INSERT INTO snippet_reports (
    id,
    snippet_id,
    reporter_id,
    reason,
    status,
    review_note,
    created_at,
    reviewed_at
) VALUES
    (1, 9, 8, '这段上传合并代码建议补充临时分片清理逻辑，不然长时间运行会占磁盘。', 'PENDING', '', '2026-03-10 12:20:00.000000', NULL),
    (2, 11, 3, '登录态校验说明写得比较清楚，问题已经确认，不需要下架。', 'RESOLVED', '管理员已核查，内容可保留，后续补充错误码说明即可。', '2026-03-10 12:24:00.000000', '2026-03-10 12:40:00.000000'),
    (3, 13, 10, '检索示例内容正常，这次举报主要是想提醒补充高亮标签的前端样式说明。', 'REJECTED', '内容不存在违规问题，驳回举报并保留公开展示。', '2026-03-10 12:28:00.000000', '2026-03-10 12:45:00.000000'),
    (4, 15, 5, '刷新令牌流程很完整，建议补充 refresh token 过期后的前端处理说明。', 'PENDING', '', '2026-03-10 12:32:00.000000', NULL),
    (5, 6, 11, 'Nginx 配置可用，已经在审核中补充了 WebSocket 超时参数说明。', 'RESOLVED', '管理员确认内容有效，已作为运维示例保留。', '2026-03-10 12:36:00.000000', '2026-03-10 12:50:00.000000'),
    (6, 18, 2, '消息重试片段建议加上消费失败次数限制，避免误解为无限重试。', 'PENDING', '', '2026-03-10 12:38:00.000000', NULL);

INSERT INTO announcements (
    id,
    title,
    content,
    level,
    author_id,
    created_at
) VALUES
    (1, '毕业设计演示环境已更新', '公共广场、社区互动和后台管理已经切换到最新演示数据，便于完整展示系统闭环。', 'INFO', 1, '2026-03-10 13:00:00.000000'),
    (2, '社区审核规则说明', '公开代码片段支持评论、回复和举报，管理员会在后台审核区处理待办记录。', 'WARNING', 1, '2026-03-10 13:10:00.000000'),
    (3, '本周新增片段方向', '本轮补充了权限控制、检索高亮、消息补偿、导出报表等更贴近真实业务的演示内容。', 'INFO', 1, '2026-03-10 13:20:00.000000'),
    (4, '答辩演示建议', '建议按 Login、Explore、Community、Dashboard、Snippets、Profile、Admin 的顺序进行讲解。', 'ALERT', 1, '2026-03-10 13:30:00.000000');

ALTER TABLE users AUTO_INCREMENT = 100;
ALTER TABLE snippets AUTO_INCREMENT = 100;
ALTER TABLE snippet_versions AUTO_INCREMENT = 100;
ALTER TABLE search_history AUTO_INCREMENT = 100;
ALTER TABLE snippet_favorites AUTO_INCREMENT = 100;
ALTER TABLE snippet_stars AUTO_INCREMENT = 100;
ALTER TABLE snippet_comments AUTO_INCREMENT = 100;
ALTER TABLE snippet_reports AUTO_INCREMENT = 100;
ALTER TABLE announcements AUTO_INCREMENT = 100;

UPDATE snippet_reports
SET reviewer_id = 1
WHERE status IN ('RESOLVED', 'REJECTED');

UPDATE announcements
SET
    active = b'1',
    updated_at = COALESCE(updated_at, created_at),
    revoked_at = NULL
WHERE active IS NULL OR updated_at IS NULL;

UPDATE snippets
SET
    excerpt = description,
    content_markdown = CONCAT(
        '## 片段说明\n',
        description,
        '\n\n## 适用场景\n',
        usage_scenario,
        '\n\n## 代码讲解\n请结合下方代码片段理解实现方式，再按你的项目边界做改造。'
    ),
    cover_image_url = CASE id
        WHEN 1 THEN 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80'
        WHEN 5 THEN 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'
        WHEN 8 THEN 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80'
        WHEN 13 THEN 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80'
        WHEN 14 THEN 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80'
        WHEN 15 THEN 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80'
        WHEN 16 THEN 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80'
        WHEN 18 THEN 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'
        ELSE NULL
    END,
    view_count = CASE id
        WHEN 1 THEN 126
        WHEN 2 THEN 88
        WHEN 3 THEN 31
        WHEN 4 THEN 17
        WHEN 5 THEN 142
        WHEN 6 THEN 96
        WHEN 7 THEN 84
        WHEN 8 THEN 118
        WHEN 9 THEN 73
        WHEN 10 THEN 52
        WHEN 11 THEN 67
        WHEN 12 THEN 44
        WHEN 13 THEN 133
        WHEN 14 THEN 101
        WHEN 15 THEN 158
        WHEN 16 THEN 124
        WHEN 17 THEN 29
        WHEN 18 THEN 109
        ELSE 0
    END;

UPDATE snippet_versions
SET
    excerpt = description,
    content_markdown = CONCAT(
        '## 版本说明\n',
        description,
        '\n\n## 适用场景\n',
        usage_scenario,
        '\n\n## 更新备注\n该版本快照保留了当时的正文说明，方便后续回滚和对比。'
    ),
    cover_image_url = CASE snippet_id
        WHEN 1 THEN 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80'
        WHEN 5 THEN 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1200&q=80'
        WHEN 8 THEN 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80'
        WHEN 13 THEN 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?auto=format&fit=crop&w=1200&q=80'
        WHEN 14 THEN 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?auto=format&fit=crop&w=1200&q=80'
        WHEN 15 THEN 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80'
        WHEN 16 THEN 'https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80'
        WHEN 18 THEN 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80'
        ELSE NULL
    END;
