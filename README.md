# 用药提醒与家属协同系统 — 平台管理端

基于 **Vue 3 + Vite + Element Plus** 实现的平台管理端，面向「平台管理员」角色，与 HarmonyOS 客户端、Spring Boot 后端共同构成系统的三层架构。

## 界面预览

管理端共 7 个页面（数据概览 / 用户管理 / 药品档案 / 异常事件 / 通知记录 / 审计日志 / 登录），下面按一条实际操作路径取 4 张：

**登录**（校验 `role === 'ADMIN'`，非管理员拒绝进入）

<img src="docs/screenshots/01-login.jpg" width="760" alt="登录页">

**药品档案**（核心业务页，支持关键词 / 状态筛选、分页、详情查看与停用）

<img src="docs/screenshots/02-medicines-list.png" width="760" alt="药品档案列表">

**药品详情**（只读抽屉，底部标注管理端的操作边界）

<img src="docs/screenshots/03-medicine-detail.png" width="500" alt="药品档案详情">

**审计日志**（停用操作自动留痕，与状态变更同事务写入）

<img src="docs/screenshots/04-audit-logs.png" width="760" alt="审计日志">

## 技术栈

| 类别 | 选型 |
|---|---|
| 框架 | Vue 3（`<script setup>` / Composition API） |
| 构建 | Vite |
| UI 组件库 | Element Plus |
| 路由 | Vue Router 4（history 模式 + 全局前置守卫） |
| HTTP | Axios（统一拦截器：附加 Token、统一错误提示、401 自动登出） |

## 功能模块

| 模块 | 页面 | 说明 |
|---|---|---|
| 登录 | `views/Login.vue` | 调用 `/api/auth/login`，校验 `role === 'ADMIN'`，非管理员拒绝进入 |
| 数据概览 | `views/Overview.vue` | 用户总数 / 启用用户 / 提醒任务 / 未关闭异常事件 / 待发通知 / 失败通知 |
| 用户管理 | `views/Users.vue` | 用户分页列表、关键词搜索、状态筛选、封禁 / 启用（需填写操作原因） |
| 药品档案 | `views/Medicines.vue` | 全平台药品分页列表、按药品名 / 账号 / 昵称搜索、按启用状态筛选、详情抽屉、停用 / 启用（需填写操作原因） |
| 异常事件 | `views/Events.vue` | 全平台异常事件分页列表、按状态筛选（未处理 / 已通知 / 已知晓 / 已关闭）、状态机时间轨迹 |
| 通知记录 | `views/Notifications.vue` | 站内通知分页列表、按发送状态筛选（待发送 / 已送达 / 失败 / 已取消）、重试次数 |
| 审计日志 | `views/AuditLogs.vue` | 管理员操作留痕：操作人、操作类型、目标类型、目标 ID、原因、时间 |

> 管理端的写操作（封禁 / 启用）会由后端写入 `admin_audit_log`，可在「审计日志」页查询，满足可追溯要求。

## 目录结构

```
medication-admin/
├── index.html
├── vite.config.js          # 开发代理：/api -> 127.0.0.1:8080
├── package.json
├── docs/
│   └── screenshots/        # README 界面截图
└── src/
    ├── main.js             # 应用入口：Element Plus + Router
    ├── App.vue
    ├── style.css           # 全局基础样式
    ├── api/
    │   ├── request.js      # Axios 实例与拦截器
    │   └── admin.js        # 管理端接口封装
    ├── router/
    │   └── index.js        # 路由表与登录守卫
    ├── layout/
    │   └── MainLayout.vue  # 侧边栏 + 顶栏主布局
    └── views/
        ├── Login.vue
        ├── Overview.vue
        ├── Users.vue
        ├── Medicines.vue
        ├── Events.vue
        ├── Notifications.vue
        └── AuditLogs.vue
```

## 如何运行

### 1. 前置条件

- Node.js 18+（本项目在 Node 22 下开发验证）
- 后端服务已启动并监听 `8080` 端口
- MySQL 中已存在管理员账号（后端启动时 `DataInitializer` 会自动初始化 `admin`）

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

默认访问地址：<http://localhost:5173/>

开发环境下 `/api` 请求由 Vite 代理转发到 `http://127.0.0.1:8080`，因此**后端必须先在 8080 端口运行**，否则登录会提示「网络错误」。

### 4. 登录

管理员账号 `admin` 由后端 `DataInitializer` 在首次启动时写入（BCrypt 加密存储），初始口令配置在后端 `application-local.yml`，该文件不入库。

> 本地首次运行时请自行设置一个口令，仓库内不提供任何可直接使用的凭证。
> 登录成功后 Token 存于 `localStorage`，路由守卫会拦截未登录访问。

### 5. 生产构建

```bash
npm run build      # 产物输出到 dist/
npm run preview    # 本地预览构建产物
```

## 后端接口依赖

所有接口均要求请求头 `Authorization: Bearer <token>`，且仅 `ADMIN` 角色可访问（后端拦截器对 `/api/admin/**` 做权限校验）。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/api/auth/login` | 登录（通用接口，管理端额外校验角色） |
| GET | `/api/admin/me` | 当前管理员信息 |
| GET | `/api/admin/overview` | 数据概览统计 |
| GET | `/api/admin/users` | 用户列表（`page` / `size` / `keyword` / `status`） |
| PATCH | `/api/admin/users/{id}/status` | 封禁 / 启用（body 含 `status`、`reason`、`version`） |
| GET | `/api/admin/medicines` | 药品档案列表（`keyword` / `enabled` / `page` / `pageSize`） |
| PATCH | `/api/admin/medicines/{id}/status` | 停用 / 启用（body 含 `status`、`reason`） |
| GET | `/api/admin/events` | 异常事件列表（`status` / `page` / `pageSize`） |
| GET | `/api/admin/notifications` | 通知记录列表（`status` / `page` / `pageSize`） |
| GET | `/api/admin/audit-logs` | 审计日志（`page` / `size` / `action`） |

## 说明

- 本系统仅对既有用药信息进行记录与提醒，**不提供疾病诊断、处方、剂量调整或药物替代等医疗建议**。
- 管理端定位为「平台运营层」，不参与具体用药业务，只负责账号状态管理与数据总览。
- **药品档案采用「只读 + 停用」模型**：药品名称、规格、剂量由用户自行录入，管理端不提供新增与编辑接口。原因是一旦管理员可代为修改用药信息，平台将事实上成为用药建议的提供方，责任边界不清。停用操作必须填写原因，并与审计记录在同一事务内写入。
