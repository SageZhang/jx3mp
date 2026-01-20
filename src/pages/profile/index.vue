<template>
  <view class="profile-page min-h-screen bg-background">
    <!-- 自定义导航栏 -->
    <view class="custom-navbar fixed top-0 left-0 right-0 z-50 bg-background border-b border-surface">
      <view class="navbar-content flex items-center justify-between px-4" :style="{ paddingTop: statusBarHeight + 'px', height: navBarHeight + 'px' }">
        <text class="text-xl font-bold text-brand">个人中心</text>
        <view class="w-8"></view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="content" :style="{ paddingTop: (statusBarHeight + navBarHeight) + 'px' }">
      <!-- 用户信息卡片 -->
      <view class="user-card bg-surface mx-4 mt-4 p-6 rounded-lg">
        <view class="flex items-center">
          <image 
            class="avatar w-16 h-16 rounded-full bg-background" 
            :src="userInfo?.avatarUrl || '/static/logo.png'" 
            mode="aspectFill"
          />
          <view class="ml-4 flex-1">
            <text class="text-lg font-bold text-textMain block">{{ userDisplayName }}</text>
            <text class="text-sm text-textMuted block mt-1">使用天数: {{ statistics?.activeDays || 0 }} 天</text>
          </view>
          <wd-button size="small" type="primary" @click="handleEditProfile">编辑</wd-button>
        </view>
      </view>

      <!-- 统计数据网格 -->
      <view class="stats-grid grid grid-cols-2 gap-4 mx-4 mt-4">
        <view class="stat-item bg-surface p-4 rounded-lg">
          <text class="text-2xl font-bold text-brand block">{{ statistics?.totalRecords || 0 }}</text>
          <text class="text-sm text-textMuted block mt-1">总记录数</text>
        </view>
        <view class="stat-item bg-surface p-4 rounded-lg">
          <text class="text-2xl font-bold text-brand block">{{ formatRevenue(statistics?.totalRevenue) }}</text>
          <text class="text-sm text-textMuted block mt-1">总收益</text>
        </view>
        <view class="stat-item bg-surface p-4 rounded-lg">
          <text class="text-2xl font-bold text-brand block">{{ statistics?.activeDays || 0 }}</text>
          <text class="text-sm text-textMuted block mt-1">活跃天数</text>
        </view>
        <view class="stat-item bg-surface p-4 rounded-lg">
          <text class="text-2xl font-bold text-brand block">{{ statistics?.signStreak || 0 }}</text>
          <text class="text-sm text-textMuted block mt-1">连签天数</text>
        </view>
      </view>

      <!-- 设置列表 -->
      <view class="settings-list mx-4 mt-4">
        <wd-cell-group border>
          <wd-cell title="主题设置" :value="preferences?.theme === 'dark' ? '深色' : '浅色'" is-link @click="handleThemeChange" />
          <wd-cell title="通知设置" is-link @click="handleNotificationChange">
            <template #value>
              <wd-switch :model-value="preferences?.notifications" @change="handleNotificationToggle" />
            </template>
          </wd-cell>
          <wd-cell title="自动备份" is-link>
            <template #value>
              <wd-switch :model-value="preferences?.autoBackup" @change="handleAutoBackupToggle" />
            </template>
          </wd-cell>
          <wd-cell title="默认角色" :value="preferences?.defaultCharacter || '未设置'" is-link @click="handleDefaultCharacter" />
          <wd-cell title="默认团牌" :value="preferences?.defaultGuild || '未设置'" is-link @click="handleDefaultGuild" />
          <wd-cell title="关于我们" is-link @click="handleAbout" />
        </wd-cell-group>
      </view>

      <!-- 退出登录按钮 -->
      <view class="mx-4 mt-6 mb-8">
        <wd-button type="error" block @click="handleLogout">退出登录</wd-button>
      </view>
    </view>

    <!-- 编辑个人信息弹窗 -->
    <wd-popup v-model="showEditPopup" position="bottom" :close-on-click-modal="false">
      <view class="edit-popup bg-surface p-6">
        <view class="text-lg font-bold text-textMain mb-4">编辑个人信息</view>
        <wd-input v-model="editForm.nickName" label="昵称" placeholder="请输入昵称" />
        <wd-input v-model="editForm.defaultCharacter" label="默认角色" placeholder="请输入默认角色" class="mt-4" />
        <wd-input v-model="editForm.defaultGuild" label="默认团牌" placeholder="请输入默认团牌" class="mt-4" />
        <view class="flex gap-4 mt-6">
          <wd-button block @click="showEditPopup = false">取消</wd-button>
          <wd-button type="primary" block @click="handleSaveProfile">保存</wd-button>
        </view>
      </view>
    </wd-popup>
  </view>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useUserStore } from '@/stores/user';
import { useAppStore } from '@/stores/app';

const userStore = useUserStore();
const appStore = useAppStore();

// 状态栏和导航栏高度
const statusBarHeight = ref(0);
const navBarHeight = ref(44);

// 用户信息
const userInfo = computed(() => userStore.userInfo);
const userDisplayName = computed(() => userStore.userDisplayName);
const preferences = computed(() => userStore.preferences);
const statistics = computed(() => userStore.statistics);

// 编辑表单
const showEditPopup = ref(false);
const editForm = ref({
  nickName: '',
  defaultCharacter: '',
  defaultGuild: ''
});

// 初始化
onMounted(async () => {
  // 获取系统信息
  const systemInfo = uni.getSystemInfoSync();
  statusBarHeight.value = systemInfo.statusBarHeight || 0;
  
  // 初始化用户数据
  await userStore.initUser();
  
  // 如果未登录，执行登录
  if (!userStore.isLoggedIn) {
    try {
      await userStore.login();
    } catch (error) {
      console.error('自动登录失败:', error);
    }
  }
});

// 格式化收益
function formatRevenue(revenue?: number): string {
  if (!revenue) return '0 金';
  if (revenue >= 10000) {
    return `${(revenue / 10000).toFixed(1)}万 金`;
  }
  return `${revenue} 金`;
}

// 编辑个人信息
function handleEditProfile() {
  editForm.value = {
    nickName: userInfo.value?.nickName || '',
    defaultCharacter: preferences.value?.defaultCharacter || '',
    defaultGuild: preferences.value?.defaultGuild || ''
  };
  showEditPopup.value = true;
}

// 保存个人信息
async function handleSaveProfile() {
  try {
    appStore.showLoading('保存中...');
    
    // 更新用户信息
    await userStore.updateUserInfo({
      nickName: editForm.value.nickName
    });
    
    // 更新偏好设置
    await userStore.updatePreferences({
      defaultCharacter: editForm.value.defaultCharacter,
      defaultGuild: editForm.value.defaultGuild
    });
    
    appStore.hideLoading();
    appStore.showSuccess('保存成功');
    showEditPopup.value = false;
  } catch (error) {
    appStore.hideLoading();
    appStore.showError('保存失败');
    console.error('保存个人信息失败:', error);
  }
}

// 主题设置
function handleThemeChange() {
  const newTheme = preferences.value?.theme === 'dark' ? 'light' : 'dark';
  userStore.updatePreferences({ theme: newTheme });
  appStore.showToast(`已切换到${newTheme === 'dark' ? '深色' : '浅色'}模式`);
}

// 通知设置
function handleNotificationChange() {
  // 这里可以打开详细的通知设置页面
}

// 通知开关
function handleNotificationToggle(value: boolean) {
  userStore.updatePreferences({ notifications: value });
}

// 自动备份开关
function handleAutoBackupToggle(value: boolean) {
  userStore.updatePreferences({ autoBackup: value });
}

// 默认角色设置
function handleDefaultCharacter() {
  uni.showModal({
    title: '设置默认角色',
    editable: true,
    placeholderText: '请输入角色名称',
    success: (res) => {
      if (res.confirm && res.content) {
        userStore.updatePreferences({ defaultCharacter: res.content });
        appStore.showSuccess('设置成功');
      }
    }
  });
}

// 默认团牌设置
function handleDefaultGuild() {
  uni.showModal({
    title: '设置默认团牌',
    editable: true,
    placeholderText: '请输入团牌名称',
    success: (res) => {
      if (res.confirm && res.content) {
        userStore.updatePreferences({ defaultGuild: res.content });
        appStore.showSuccess('设置成功');
      }
    }
  });
}

// 关于我们
function handleAbout() {
  uni.showModal({
    title: '关于我们',
    content: 'JX3 Raid Manager v1.0.0\n剑网3副本管家\n\n为剑网3玩家提供副本记录管理和团长评价服务',
    showCancel: false
  });
}

// 退出登录
async function handleLogout() {
  const confirmed = await appStore.showConfirm('确认退出', '确定要退出登录吗？');
  if (confirmed) {
    await userStore.logout();
    appStore.showSuccess('已退出登录');
    // 可以跳转到首页
    uni.switchTab({ url: '/pages/index/index' });
  }
}
</script>

<style scoped>
.profile-page {
  background-color: #1a1a1a;
}

.custom-navbar {
  background-color: #1a1a1a;
  border-bottom: 1px solid #242424;
}

.navbar-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.user-card {
  background-color: #242424;
}

.avatar {
  border: 2px solid #D4AF37;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
}

.stat-item {
  background-color: #242424;
}

.edit-popup {
  background-color: #242424;
  border-top-left-radius: 1rem;
  border-top-right-radius: 1rem;
}
</style>
