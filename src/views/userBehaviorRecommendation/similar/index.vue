<template>
  <div class="similar-items-page page-container">
    <div class="page-header">
      <h2>相似商品推荐</h2>
      <div class="header-actions">
        <el-input
          v-model="itemId"
          placeholder="输入商品ID"
          style="width: 240px"
          clearable
        />
        <el-input-number v-model="topK" :min="5" :max="20" placeholder="推荐数量" style="width: 120px" />
        <el-button type="primary" :loading="similarLoading" @click="handleSearch">
          查找相似商品
        </el-button>
      </div>
    </div>

    <!-- 相似商品列表 -->
    <div class="similar-grid">
      <div v-for="item in similarList" :key="item.itemId" class="similar-card">
        <div class="card-image">
          <img v-if="item.image" :src="item.image" :alt="item.title" @error="handleImgError" />
          <div v-else class="img-placeholder"><el-icon><Goods /></el-icon></div>
        </div>
        <div class="card-info">
          <h4 class="card-title" :title="item.title">{{ item.title }}</h4>
          <div class="card-tags">
            <el-tag v-if="item.category" size="small" type="info">{{ item.category }}</el-tag>
            <el-tag v-if="item.matchType" size="small" type="warning">{{ item.matchType === 'category' ? '同类目' : '相似' }}</el-tag>
          </div>
          <div class="card-meta">
            <span v-if="item.price" class="price">¥{{ item.price }}</span>
            <span v-if="item.similarity" class="similarity">相似度 {{ item.similarity }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 空状态 -->
    <div v-if="!similarLoading && similarList.length === 0" class="empty-state">
      <el-empty description="请输入商品ID查找相似商品" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useDataCacheStore } from "@/stores/dataCache";
import { defineRouteMeta } from "@kesplus/kesplus";

defineOptions({ name: "SimilarItemsPage" });
defineRouteMeta({ name: "similarRecommend", title: "相似商品", icon: "Connection", isKeepAlive: true });

const store = useDataCacheStore();
const itemId = ref("");
const topK = ref(10);

const similarLoading = computed(() => store.getLoadingState("behaviorSimilar"));

const similarList = computed(() => {
  const v = store.userBehavior.similar;
  if (!v) return [];
  if (Array.isArray(v)) return v;
  return v.similarItems || v.products || [];
});

const handleImgError = (e) => {
  e.target.style.display = "none";
};

const handleSearch = () => {
  if (!itemId.value) return;
  store.fetchBehaviorSimilar({ itemId: itemId.value, topK: topK.value });
};
</script>

<style scoped>
.similar-items-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
.page-header h2 { margin: 0; color: #5c3d00; }
.header-actions { display: flex; gap: 12px; flex-wrap: wrap; }
.similar-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 16px; }
.similar-card { background: #fffaf0; border: 1px solid #ecd9a1; border-radius: 12px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; }
.similar-card:hover { transform: translateY(-2px); box-shadow: 0 4px 16px rgba(243, 184, 51, 0.2); }
.card-image { width: 100%; height: 160px; overflow: hidden; background: #f5f0e6; display: flex; align-items: center; justify-content: center; }
.card-image img { width: 100%; height: 100%; object-fit: cover; }
.img-placeholder { color: #d4b87a; font-size: 40px; }
.card-info { padding: 12px; }
.card-title { font-size: 13px; color: #5c3d00; margin: 0 0 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: bold; }
.card-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px; }
.card-meta { display: flex; justify-content: space-between; align-items: center; }
.price { font-size: 16px; font-weight: bold; color: #f3b833; }
.similarity { font-size: 11px; color: #8b6f34; }
.empty-state { padding: 60px; }
</style>
