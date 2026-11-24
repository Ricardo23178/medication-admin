<template>
  <div>
    <el-card shadow="never">
      <!-- 筛选 -->
      <div class="toolbar">
        <el-select v-model="query.action" placeholder="操作类型" clearable style="width: 180px">
          <el-option label="用户封禁/启用" value="USER_STATUS" />
          <el-option label="配置更新" value="SETTING_UPDATE" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
      </div>

      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="operatorId" label="操作人ID" width="100" />
        <el-table-column prop="action" label="操作类型" min-width="140">
          <template #default="{ row }">
            <el-tag size="small" :type="row.action === 'USER_STATUS' ? 'warning' : 'info'">
              {{ row.action === 'USER_STATUS' ? '用户封禁/启用' : '配置更新' }}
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
