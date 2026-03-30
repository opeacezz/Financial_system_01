<template>
  <div class="hot-recommend-page page-container">
    <div class="page-header">
      <h2>热门商品推荐</h2>
      <div class="header-actions">
        <el-select v-model="category" placeholder="全部分类" clearable style="width: 160px">
          <el-option label="女装服饰" value="女装服饰" />
          <el-option label="母婴用品" value="母婴用品" />
          <el-option label="家居百货" value="家居百货" />
          <el-option label="美妆护肤" value="美妆护肤" />
          <el-option label="男装" value="男装" />
        </el-select>
        <el-input-number v-model="topK" :min="5" :max="50" placeholder="Top N" style="width: 120px" />
        <el-button type="primary" :loading="hotLoading" @click="refresh">
          {{ hotLoading ? '加载中...' : '刷新榜单' }}
        </el-button>
      </div>
    </div>

    <!-- 热门榜单 -->
    <div class="hot-list">
      <div v-for="(item, index) in hotList" :key="`${item.itemId}-${index}`" class="hot-item">
        <div class="hot-rank" :class="'rank-' + (index + 1)">
          <span>{{ index + 1 }}</span>
        </div>
        <div class="hot-image">
          <img v-if="item.image" :src="item.image" :alt="item.title" @error="handleImgError" />
          <div v-else class="img-placeholder"><el-icon><Goods /></el-icon></div>
        </div>
        <div class="hot-info">
          <h4 class="hot-title" :title="item.title">{{ item.title }}</h4>
          <div class="hot-meta">
            <span v-if="item.category" class="meta-tag">{{ item.category }}</span>
            <span v-if="item.salesCount" class="meta-sales">销量 {{ (item.salesCount || 0).toLocaleString() }}</span>
          </div>
        </div>
        <div v-if="item.price" class="hot-price">¥{{ item.price }}</div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!hotLoading && hotList.length === 0" class="empty-state">
      <el-empty description="暂无热门商品数据" />
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { useHotRecommend } from "../hooks/useUserBehavior";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "HotRecommendPage" });
defineRouteMeta({ name: "hotRecommend", title: "热门推荐", icon: "Star" });

const category = ref("");
const topK = ref(20);

const { data: hotData, loading: hotLoading, run: refreshHot } = useHotRecommend();

const hotList = computed(() => {
  if (!hotData.value) return [];
  let raw = [];
  if (Array.isArray(hotData.value)) raw = hotData.value;
  else raw = hotData.value.hotItems || hotData.value.products || hotData.value.list || [];
  return raw.map((item) => ({
    ...item,
    salesCount: item.salesCount ?? item.heat ?? item.score,
  }));
});

const handleImgError = (e) => {
  e.target.style.display = "none";
};

const refresh = () => {
  const params = { topK: topK.value };
  if (category.value) params.category = category.value;
  refreshHot(params);
};

onMounted(() => refresh());
</script>

<style scoped>
.hot-recommend-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; }
.hot-list { display: flex; flex-direction: column; gap: 12px; }
.hot-item { display: flex; align-items: center; gap: 16px; background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; padding: 16px; transition: box-shadow 0.2s; }
.hot-item:hover { box-shadow: 0 2px 12px rgba(243, 184, 51, 0.15); }
.hot-rank { width: 40px; height: 40px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: bold; flex-shrink: 0; background: #ecd9a1; color: #8b6f34; }
.hot-rank.rank-1 { background: #f3b833; color: #fff; }
.hot-rank.rank-2 { background: #d79b17; color: #fff; }
.hot-rank.rank-3 { background: #c98b11; color: #fff; }
.hot-image { width: 60px; height: 60px; border-radius: 8px; overflow: hidden; flex-shrink: 0; background: #f5f0e6; display: flex; align-items: center; justify-content: center; }
.hot-image img { width: 100%; height: 100%; object-fit: cover; }
.img-placeholder { color: #d4b87a; font-size: 24px; }
.hot-info { flex: 1; min-width: 0; }
.hot-title { margin: 0 0 6px; font-size: 14px; color: #5c3d00; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: bold; }
.hot-meta { display: flex; gap: 8px; align-items: center; }
.meta-tag { background: rgba(243, 184, 51, 0.15); color: #8b6f34; font-size: 11px; padding: 1px 6px; border-radius: 4px; }
.meta-sales { font-size: 12px; color: #8b6f34; }
.hot-price { font-size: 18px; font-weight: bold; color: #f3b833; flex-shrink: 0; }
.empty-state { padding: 60px; }
</style>
