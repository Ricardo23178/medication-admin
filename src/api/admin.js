import request from './request'

// 登录
export function login(data) {
  return request.post('/auth/login', data)
}

// 管理员身份信息
export function adminMe() {
  return request.get('/admin/me')
}

// 统计总览
export function adminOverview() {
  return request.get('/admin/overview')
}

// 用户列表
export function adminUsers(params) {
  return request.get('/admin/users', { params })
}

// 封禁/启用用户
export function adminUserStatus(id, data) {
  return request.patch(`/admin/users/${id}/status`, data)
}

// 药品档案（管理端只读 + 停用）
export function adminMedicines(params) {
  return request.get('/admin/medicines', { params })
}

// 停用 / 启用药品
export function adminMedicineStatus(id, data) {
  return request.patch(`/admin/medicines/${id}/status`, data)
}

// 异常事件
export function adminEvents(params) {
  return request.get('/admin/events', { params })
}

// 通知记录
export function adminNotifications(params) {
  return request.get('/admin/notifications', { params })
}

// 审计日志
export function adminAuditLogs(params) {
  return request.get('/admin/audit-logs', { params })
}
