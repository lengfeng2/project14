<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { Shop } from '@/types'

interface Props {
  shop: Shop
}

const props = defineProps<Props>()
const router = useRouter()

const goToShop = () => {
  router.push(`/shop/${props.shop.id}`)
}

const ratingStars = (rating: number) => {
  const fullStars = Math.floor(rating)
  const hasHalf = rating % 1 >= 0.5
  return '⭐'.repeat(fullStars) + (hasHalf ? '½' : '')
}
</script>

<template>
  <div class="shop-card" @click="goToShop">
    <div class="shop-logo">
      <img :src="shop.logo" :alt="shop.name" />
    </div>
    <div class="shop-info">
      <div class="shop-header">
        <h3 class="shop-name">{{ shop.name }}</h3>
        <span v-if="shop.promotion" class="shop-promotion">
          {{ shop.promotion }}
        </span>
      </div>
      <div class="shop-stats">
        <div class="shop-rating">
          <span class="rating-stars">{{ ratingStars(shop.rating) }}</span>
          <span class="rating-value">{{ shop.rating }}</span>
          <span class="rating-count">月售{{ shop.ratingCount }}单</span>
        </div>
        <div class="shop-delivery">
          <span class="delivery-time">{{ shop.deliveryTime }}</span>
          <span class="delivery-distance">{{ shop.distance }}</span>
        </div>
      </div>
      <div class="shop-fees">
        <span>配送费¥{{ shop.deliveryFee }}</span>
        <span>起送¥{{ shop.minOrderAmount }}</span>
      </div>
      <div class="shop-tags" v-if="shop.tags.length > 0">
        <span v-for="tag in shop.tags" :key="tag" class="tag">
          {{ tag }}
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shop-card {
  display: flex;
  padding: 16px;
  background-color: #ffffff;
  cursor: pointer;
  transition: background-color 0.2s;
}

.shop-card:active {
  background-color: #f5f5f5;
}

.shop-logo {
  width: 72px;
  height: 72px;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}

.shop-logo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.shop-info {
  flex: 1;
  margin-left: 12px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.shop-header {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.shop-name {
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.shop-promotion {
  padding: 2px 6px;
  background-color: #fff0e6;
  color: #ff6b35;
  font-size: 11px;
  border-radius: 4px;
  flex-shrink: 0;
}

.shop-stats {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
}

.shop-rating {
  display: flex;
  align-items: center;
  gap: 4px;
}

.rating-stars {
  font-size: 12px;
}

.rating-value {
  font-size: 14px;
  font-weight: 500;
  color: #ff6b35;
}

.rating-count {
  font-size: 12px;
  color: #999999;
}

.shop-delivery {
  display: flex;
  gap: 8px;
}

.delivery-time,
.delivery-distance {
  font-size: 12px;
  color: #666666;
}

.shop-fees {
  display: flex;
  gap: 12px;
  margin-top: 4px;
  font-size: 12px;
  color: #999999;
}

.shop-tags {
  display: flex;
  gap: 6px;
  margin-top: 6px;
  flex-wrap: wrap;
}

.tag {
  padding: 2px 6px;
  background-color: #f5f5f5;
  color: #666666;
  font-size: 11px;
  border-radius: 4px;
}
</style>
