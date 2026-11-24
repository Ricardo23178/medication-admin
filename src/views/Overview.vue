<template>
  <div>
    <el-row :gutter="16">
      <el-col :span="6" v-for="item in cards" :key="item.key">
        <el-card class="stat-card" shadow="hover">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { adminOverview } from '../api/admin'

const cards = ref([
  { key: 'totalUsers', label: '用户总数', value: 0 },
  { key: 'activeUsers', label: '启用用户', value: 0 },
  { key: 'openEvents', label: '未关闭异常事件', value: 0 },
  { key: 'totalTasks', label: '提醒任务总数', value: 0 },
  { key: 'pendingNotifications', label: '待发通知', value: 0 },
  { key: 'failedNotifications', label: '失败通知', value: 0 },
])

async function load() {
  const res = await adminOverview()
  const data = res.data
  cards.value.forEach((c) => {
    c.value = data[c.key] ?? 0
  })
}

onMounted(load)
</script>

<style scoped>
.stat-card {
  margin-bottom: 16px;
  text-align: center;
}

.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #1f3b8c;
}

.stat-label {
  margin-top: 8px;
  color: #909399;
  font-size: 13px;
}
</style>
