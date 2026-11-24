<template>
  <div>
    <el-card shadow="never">
      <el-alert
        class="tip"
        type="info"
        :closable="false"
        show-icon
        title="站内通知由后端统一投递：PENDING 待发送 → SENT 已送达；失败可有限重试（retryCount），家属解绑后相关告警会被置为 CANCELLED。"
      />

      <!-- 筛选栏 -->
      <div class="toolbar">
        <el-select
          v-model="query.status"
          placeholder="发送状态"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="(item, key) in SEND_STATUS_MAP"
            :key="key"
            :label="item.label"
            :value="key"
          />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <!-- 通知表格 -->
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="type" label="通知类型" min-width="130">
          <template #default="{ row }">
            <el-tag
              :type="row.type === 'FAMILY_ALERT' ? 'danger' : 'info'"
              effect="plain"
              size="small"
            >
              {{ TYPE_MAP[row.type] || row.type || '—' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bizType" label="关联业务" min-width="130">
          <template #default="{ row }">
            {{ BIZ_TYPE_MAP[row.bizType] || row.bizType || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="sendStatus" label="发送状态" width="120">
          <template #default="{ row }">
            <el-tag :type="SEND_STATUS_MAP[row.sendStatus]?.tag || 'info'" size="small">
              {{ SEND_STATUS_MAP[row.sendStatus]?.label || row.sendStatus }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="retryCount" label="重试次数" width="100">
          <template #default="{ row }">
            <span :class="{ warn: row.retryCount > 0 }">{{ row.retryCount ?? 0 }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" min-width="170" />
        <el-table-column prop="sentAt" label="送达时间" min-width="170">
          <template #default="{ row }">
            {{ row.sentAt || '—' }}
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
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
import { adminNotifications } from '../api/admin'

const TYPE_MAP = {
  FAMILY_ALERT: '家属告警',
  SYSTEM: '系统通知',
}

const BIZ_TYPE_MAP = {
  ABNORMAL_EVENT: '异常事件',
  REMIND_TASK: '提醒任务',
}

const SEND_STATUS_MAP = {
  PENDING: { label: '待发送', tag: 'warning' },
  SENT: { label: '已送达', tag: 'success' },
  FAILED: { label: '发送失败', tag: 'danger' },
  CANCELLED: { label: '已取消', tag: 'info' },
}

const loading = ref(false)
const list = ref([])
const total = ref(0)
const query = reactive({
  status: '',
  page: 1,
  pageSize: 10,
})

async function load() {
  loading.value = true
  try {
    const res = await adminNotifications({
      status: query.status || undefined,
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

function reset() {
  query.status = ''
  search()
}

onMounted(load)
</script>

<style scoped>
.tip {
  margin-bottom: 16px;
}

.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.warn {
  color: #e6a23c;
  font-weight: 600;
}
</style>
