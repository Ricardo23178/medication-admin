<template>
  <div>
    <el-card shadow="never">
      <!-- 筛选 -->
      <div class="toolbar">
        <el-select v-model="query.action" placeholder="操作类型" clearable style="width: 180px">
          <el-option v-for="(item, key) in ACTION_MAP" :key="key" :label="item.label" :value="key" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
      </div>

      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="operatorId" label="操作人ID" width="100" />
        <el-table-column prop="action" label="操作类型" min-width="140">
          <template #default="{ row }">
            <el-tag size="small" :type="actionOf(row.action).type">
              {{ actionOf(row.action).label }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="targetType" label="目标类型" width="100" />
        <el-table-column prop="targetId" label="目标ID" width="90" />
        <el-table-column prop="reason" label="操作原因" min-width="160" show-overflow-tooltip />
        <el-table-column prop="createTime" label="操作时间" min-width="160" />
      </el-table>

      <el-pagination
        class="pagination"
        v-model:current-page="query.page"
        v-model:page-size="query.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50]"
        layout="total, sizes, prev, pager, next"
        @current-change="load"
        @size-change="search"
      />
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { adminAuditLogs } from '../api/admin'

// 审计动作字典：新增动作只改这里，模板与筛选下拉自动同步
const ACTION_MAP = {
  USER_STATUS: { label: '用户封禁/启用', type: 'warning' },
  SETTING_UPDATE: { label: '配置更新', type: 'info' },
  MEDICINE_STATUS: { label: '药品停用/启用', type: 'danger' },
}

function actionOf(action) {
  return ACTION_MAP[action] || { label: action, type: 'info' }
}

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({
  action: '',
  page: 1,
  pageSize: 10,
})

async function load() {
  loading.value = true
  try {
    const res = await adminAuditLogs({
      action: query.action || undefined,
      page: query.page,
      pageSize: query.pageSize,
    })
    list.value = res.data.items
    total.value = res.data.total
  } catch (e) {
    // 拦截器已提示
  } finally {
    loading.value = false
  }
}

function search() {
  query.page = 1
  load()
}

onMounted(load)
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}
</style>
