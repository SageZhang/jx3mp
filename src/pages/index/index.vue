<template>
  <view class="container p-4 flex flex-col items-center justify-center h-full">
    <image class="w-24 h-24 mb-4" src="/static/logo.png" mode="aspectFit" />
    <text class="text-2xl font-bold text-brand mb-2">JX3 Raid Manager</text>
    <text class="text-textMuted text-sm mb-8">我的副本管家</text>
    
    <view class="w-full space-y-4">
      <wd-button type="primary" block>开始今日运势</wd-button>
      <wd-button type="info" block plain>查看团帖</wd-button>
    </view>
    
    <view class="mt-8 p-4 bg-surface rounded-lg w-full">
      <text class="text-textMain">今日收益: </text>
      <text class="text-brand font-bold">0 金</text>
    </view>
  </view>
</template>

<script setup lang="ts">
import { ref } from 'vue'
const title = ref('JX3 Raid Manager')
</script>

<style scoped>
/* Scoped styles can still be used, but Tailwind is preferred */
</style>
