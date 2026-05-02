<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import TabBar from '@/components/common/TabBar.vue'

const route = useRoute()
const showTabBar = computed(() => route.meta.showTabBar === true)
</script>

<template>
  <div id="app">
    <router-view />
    <TabBar v-if="showTabBar" />
  </div>
</template>
