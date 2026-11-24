<template>
  <div>
    <el-card shadow="never">
      <el-alert
        class="tip"
        type="info"
        :closable="false"
        show-icon
        title="异常事件由「提醒任务到期未确认」自动生成，状态按 OPEN → NOTIFIED → ACKNOWLEDGED → CLOSED 流转。"
      />

      <!-- 筛选栏 -->
      <div class="toolbar">
        <el-select
          v-model="query.status"
          placeholder="事件状态"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="(item, key) in STATUS_MAP"
            :key="key"
            :label="item.label"
            :value="key"
          />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
      </div>

      <!-- 事件表格 -->
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="75" />
        <el-table-column label="被照护方" min-width="140">
          <template #default="{ row }">
            <div class="user-cell">
              <span class="nickname">{{ row.userNickname || '未知用户' }}</span>
              <span class="account">{{ row.userAccount || '' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="漏服药品" min-width="150">
          <template #default="{ row }">
            <span v-if="row.medicineName">{{ row.medicineName }}</span>
            <span v-else class="muted">药品已删除</span>
          </template>
        </el-table-column>
        <el-table-column prop="type" label="异常类型" min-width="160">
          <template #default="{ row }">
            <el-tag type="danger" effect="plain" size="small">
              {{ TYPE_MAP[row.type] || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="115">
          <template #default="{ row }">
            <el-tag :type="STATUS_MAP[row.status]?.tag || 'info'" size="small">
              {{ STATUS_MAP[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="scheduledAt" label="应服时间" min-width="165">
          <template #default="{ row }">
            {{ row.scheduledAt || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="occurredAt" label="异常发生" min-width="165" />
        <el-table-column prop="notifiedAt" label="通知家属" min-width="165">
          <template #default="{ row }">
            {{ row.notifiedAt || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="acknowledgedAt" label="家属确认" min-width="165">
          <template #default="{ row }">
            {{ row.acknowledgedAt || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="closedAt" label="关闭时间" min-width="165">
          <template #default="{ row }">
            {{ row.closedAt || '—' }}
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
import { adminEvents } from '../api/admin'

const TYPE_MAP = {
  UNCONFIRMED_TIMEOUT: '超时未确认服药',
  CONSECUTIVE_UNCONFIRMED: '连续多次未确认',
  PLAN_ENDED_UNFINISHED: '计划周期内未完成',
}

const STATUS_MAP = {
  OPEN: { label: '未处理', tag: 'danger' },
  NOTIFIED: { label: '已通知家属', tag: 'warning' },
  ACKNOWLEDGED: { label: '家属已知晓', tag: 'primary' },
  CLOSED: { label: '已关闭', tag: 'info' },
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
    const res = await adminEvents({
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

.user-cell {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.nickname {
  color: #303133;
  font-weight: 500;
}

.account {
  color: #909399;
  font-size: 12px;
}

.muted {
  color: #c0c4cc;
}
</style>
