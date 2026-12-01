<template>
  <div>
    <el-card shadow="never">
      <!-- 搜索栏 -->
      <div class="toolbar">
        <el-input
          v-model="query.keyword"
          placeholder="搜索药品名 / 账号 / 昵称"
          clearable
          style="width: 240px"
          @keyup.enter="search"
        />
        <el-select
          v-model="query.enabled"
          placeholder="药品状态"
          clearable
          style="width: 140px"
        >
          <el-option label="启用" :value="1" />
          <el-option label="已停用" :value="0" />
        </el-select>
        <el-button type="primary" @click="search">查询</el-button>
        <el-button @click="reset">重置</el-button>
        <span class="tip">共 {{ total }} 条药品档案</span>
      </div>

      <!-- 药品表格 -->
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="70" />
        <el-table-column prop="name" label="药品名称" min-width="150" show-overflow-tooltip />
        <el-table-column prop="specification" label="规格" min-width="120">
          <template #default="{ row }">{{ row.specification || '—' }}</template>
        </el-table-column>
        <el-table-column label="剂量" min-width="110">
          <template #default="{ row }">
            {{ row.dosage ? `${row.dosage}${row.unit || ''}` : '—' }}
          </template>
        </el-table-column>
        <el-table-column label="归属用户" min-width="160">
          <template #default="{ row }">
            <div class="owner">
              <span>{{ row.ownerName || '已注销用户' }}</span>
              <span class="account">{{ row.ownerAccount }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled === 1 ? 'success' : 'info'" size="small">
              {{ row.enabled === 1 ? '启用' : '已停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="录入时间" min-width="165" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="showDetail(row)">
              详情
            </el-button>
            <el-button
              link
              :type="row.enabled === 1 ? 'danger' : 'success'"
              size="small"
              @click="toggleStatus(row)"
            >
              {{ row.enabled === 1 ? '停用' : '启用' }}
            </el-button>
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

    <!-- 详情抽屉：只读，不含任何药事建议字段 -->
    <el-drawer v-model="detailVisible" title="药品档案详情" size="440px">
      <el-descriptions v-if="current" :column="1" border>
        <el-descriptions-item label="档案 ID">{{ current.id }}</el-descriptions-item>
        <el-descriptions-item label="药品名称">{{ current.name }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ current.specification || '—' }}</el-descriptions-item>
        <el-descriptions-item label="剂量">
          {{ current.dosage ? `${current.dosage}${current.unit || ''}` : '—' }}
        </el-descriptions-item>
        <el-descriptions-item label="归属用户">
          {{ current.ownerName || '已注销用户' }}（{{ current.ownerAccount }}）
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="current.enabled === 1 ? 'success' : 'info'" size="small">
            {{ current.enabled === 1 ? '启用' : '已停用' }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="备注说明">{{ current.remark || '—' }}</el-descriptions-item>
        <el-descriptions-item label="药品图片">
          <el-image
            v-if="current.imageUrl"
            :src="current.imageUrl"
            :preview-src-list="[current.imageUrl]"
            style="width: 120px; height: 120px"
            fit="cover"
          />
          <span v-else>—</span>
        </el-descriptions-item>
        <el-descriptions-item label="录入时间">{{ current.createTime }}</el-descriptions-item>
        <el-descriptions-item label="更新时间">{{ current.updateTime }}</el-descriptions-item>
      </el-descriptions>
      <el-alert
        class="notice"
        type="info"
        :closable="false"
        title="管理端仅可查看与停用，不提供代录或修改药品信息"
        description="药品名称、规格、剂量由用户自行录入，平台不做药事建议。"
      />
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { adminMedicines, adminMedicineStatus } from '../api/admin'

const loading = ref(false)
const list = ref([])
const total = ref(0)
const detailVisible = ref(false)
const current = ref(null)

const query = reactive({
  keyword: '',
  enabled: null,
  page: 1,
  pageSize: 10,
})

async function load() {
  loading.value = true
  try {
    const res = await adminMedicines({
      keyword: query.keyword || undefined,
      enabled: query.enabled === null ? undefined : query.enabled,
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
  query.keyword = ''
  query.enabled = null
  search()
}

function showDetail(row) {
  current.value = row
  detailVisible.value = true
}

async function toggleStatus(row) {
  const target = row.enabled === 1 ? 0 : 1
  const actionText = target === 1 ? '启用' : '停用'
  try {
    const { value } = await ElMessageBox.prompt(
      `确定要${actionText}药品「${row.name}」吗？请填写操作原因（3-200字）`,
      '确认操作',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPlaceholder: `请输入${actionText}原因`,
        inputValidator: (v) => (v && v.trim().length >= 3) || '原因至少3个字',
      },
    )
    await adminMedicineStatus(row.id, { status: target, reason: value.trim() })
    ElMessage.success(`${actionText}成功`)
    load()
  } catch (e) {
    // 取消或失败
  }
}

onMounted(load)
</script>

<style scoped>
.toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: center;
}

.tip {
  margin-left: auto;
  font-size: 13px;
  color: #909399;
}

.owner {
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}

.account {
  font-size: 12px;
  color: #909399;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.notice {
  margin-top: 16px;
}
</style>
