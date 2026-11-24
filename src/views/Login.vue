<template>
  <div class="login-container">
    <div class="login-card">
      <h2 class="login-title">用药提醒与家属协同系统</h2>
      <p class="login-subtitle">平台管理端</p>
      <el-form :model="form" @keyup.enter="handleLogin">
        <el-form-item>
          <el-input
            v-model="form.account"
            placeholder="管理员账号"
            size="large"
            :prefix-icon="'User'"
          />
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="form.password"
            type="password"
            placeholder="密码"
            size="large"
            show-password
            :prefix-icon="'Lock'"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { login } from '../api/admin'

const router = useRouter()
const loading = ref(false)
const form = reactive({
  account: '',
  password: '',
})

async function handleLogin() {
  if (!form.account || !form.password) {
    ElMessage.warning('请输入账号和密码')
    return
  }
  loading.value = true
  try {
    const res = await login({ account: form.account, password: form.password })
    // 后端返回 { code, message, data: { token, user } }
    const token = res.data?.token
    const user = res.data?.user
    // 校验是否为管理员
    if (user?.role !== 'ADMIN') {
      ElMessage.error('该账号不是平台管理员，无法登录管理端')
      return
    }
    localStorage.setItem('admin_token', token)
    localStorage.setItem('admin_name', user?.nickname || user?.account || '管理员')
    ElMessage.success('登录成功')
    router.push('/overview')
  } catch (e) {
    // 错误已在拦截器里提示
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-container {
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #1f3b8c 0%, #3a6fd8 100%);
}

.login-card {
  width: 380px;
  background: #fff;
  border-radius: 12px;
  padding: 40px 36px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.2);
}

.login-title {
  text-align: center;
  font-size: 20px;
  color: #1f3b8c;
  margin-bottom: 4px;
}

.login-subtitle {
  text-align: center;
  color: #909399;
  font-size: 13px;
  margin-bottom: 28px;
}
</style>
